#!/usr/bin/env bash
# Кладёт секреты для почтовых напоминаний в GitHub Secrets этого репозитория.
#
#   ./scripts/set-secrets.sh
#
# Значения вводятся здесь, в терминале, и передаются в gh только через stdin:
# они не печатаются, не пишутся в файлы и не попадают в историю команд.
# Можно запускать повторно, чтобы заменить один секрет.
# Работает на macOS (bash 3.2+), в Linux и в Git Bash на Windows.

set -uo pipefail

PROJECT_ID='unihop-88ba6'
DEFAULT_GMAIL_USER='unihop123@gmail.com'
APP_PASSWORDS_URL='https://myaccount.google.com/apppasswords'
SERVICE_ACCOUNT_URL="https://console.firebase.google.com/project/${PROJECT_ID}/settings/serviceaccounts/adminsdk"

failed=0

trim() { local s=$1; s=${s#"${s%%[![:space:]]*}"}; s=${s%"${s##*[![:space:]]}"}; printf '%s' "$s"; }

open_url() {
  case "$(uname -s)" in
    Darwin) open "$1" 2>/dev/null ;;
    MINGW*|MSYS*|CYGWIN*) cmd.exe //c start "" "${1//&/^&}" 2>/dev/null ;;   # "//c": Git Bash would turn "/c" into the path C:\
    *) xdg-open "$1" >/dev/null 2>&1 ;;
  esac || echo "   Не получилось открыть браузер. Открой вручную: $1"
}

# put_secret NAME VARNAME — the value goes to gh through stdin only (printf is a shell builtin, so it never shows in the process list).
put_secret() {
  if printf '%s' "${!2}" | gh secret set "$1" --repo "$repo" >/dev/null; then
    echo "   ✓ $1 сохранён"
  else
    echo "   ✗ Не удалось сохранить $1 (ошибка gh выше)"; failed=1
  fi
}

# copy_clipboard < value — prints nothing. Returns 1 if this computer has no clipboard command.
copy_clipboard() {
  if command -v pbcopy >/dev/null 2>&1; then pbcopy
  elif command -v clip.exe >/dev/null 2>&1; then clip.exe
  elif command -v wl-copy >/dev/null 2>&1; then wl-copy
  elif command -v xclip >/dev/null 2>&1; then xclip -selection clipboard
  else cat >/dev/null; return 1
  fi
}
has_clipboard() { command -v pbcopy || command -v clip.exe || command -v wl-copy || command -v xclip; } >/dev/null 2>&1
paste_keys() { [[ $(uname -s) == Darwin ]] && echo 'Cmd+V' || echo 'Ctrl+V'; }

# 32 random bytes as hex, into the variable named $1 (never printed).
new_random_hex() {
  local v
  if command -v openssl >/dev/null 2>&1; then v=$(openssl rand -hex 32 2>/dev/null); fi
  if [[ ! ${v:-} =~ ^[0-9a-f]{64}$ ]] && command -v node >/dev/null 2>&1; then v=$(node -e 'process.stdout.write(require("crypto").randomBytes(32).toString("hex"))'); fi
  [[ ${v:-} =~ ^[0-9a-f]{64}$ ]] || return 1
  printf -v "$1" '%s' "$v"
}

# A path typed or dropped into the terminal: macOS Terminal escapes spaces ("My\ File.json"), Windows wraps it in quotes.
clean_path() {
  local p; p=$(trim "$1")
  p=${p#\"}; p=${p%\"}; p=${p#\'}; p=${p%\'}
  p=$(trim "$p")
  case $p in "~/"*) p="$HOME/${p#\~/}" ;; esac
  if [[ $p =~ ^[A-Za-z]:[\\/] ]] && command -v cygpath >/dev/null 2>&1; then p=$(cygpath -u "$p"); fi   # C:\Users\... → /c/Users/...
  if [[ ! -e $p ]]; then p=$(printf '%s' "$p" | sed 's/\\\(.\)/\1/g'); fi
  printf '%s' "$p"
}

# Checks the file is a service-account key for our project. Prints only a reason, never the file's contents.
check_service_account() {
  local f=$1 type pid
  if command -v node >/dev/null 2>&1; then
    node -e '
      let j; try { j = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")); } catch { console.log("это не JSON"); process.exit(1); }
      if (j.type !== "service_account") { console.log("в файле нет \"type\": \"service_account\" — это не ключ сервисного аккаунта"); process.exit(1); }
      if (j.project_id !== process.argv[2]) { console.log("ключ от другого проекта Firebase, нужен " + process.argv[2]); process.exit(1); }
      if (!j.private_key || !j.client_email) { console.log("в ключе нет private_key или client_email"); process.exit(1); }
    ' "$f" "$PROJECT_ID"
    return
  fi
  if command -v plutil >/dev/null 2>&1; then   # always present on macOS, reads JSON too
    type=$(plutil -extract type raw -o - "$f" 2>/dev/null) || { echo "это не JSON"; return 1; }
    pid=$(plutil -extract project_id raw -o - "$f" 2>/dev/null)
    [[ $type == service_account ]] || { echo "в файле нет \"type\": \"service_account\" — это не ключ сервисного аккаунта"; return 1; }
    [[ $pid == "$PROJECT_ID" ]] || { echo "ключ от другого проекта Firebase, нужен $PROJECT_ID"; return 1; }
    return 0
  fi
  if python3 -c 'import json' >/dev/null 2>&1; then
    python3 -c '
import json, sys
try: j = json.load(open(sys.argv[1], encoding="utf-8"))
except Exception: print("это не JSON"); sys.exit(1)
if j.get("type") != "service_account": print("в файле нет \"type\": \"service_account\" — это не ключ сервисного аккаунта"); sys.exit(1)
if j.get("project_id") != sys.argv[2]: print("ключ от другого проекта Firebase, нужен " + sys.argv[2]); sys.exit(1)
' "$f" "$PROJECT_ID"
    return
  fi
  echo "нечем проверить JSON (нужен node, plutil или python3)"; return 1
}

# ---------- gh и вход ----------

if ! command -v gh >/dev/null 2>&1; then
  echo "Не найден GitHub CLI (gh). Установи его и войди в GitHub:"
  case "$(uname -s)" in
    Darwin) echo "   brew install gh" ;;
    MINGW*|MSYS*|CYGWIN*) echo "   winget install --id GitHub.cli   (потом открой терминал заново)" ;;
    *) echo "   https://github.com/cli/cli#installation" ;;
  esac
  echo "   gh auth login"
  exit 1
fi
if ! gh auth status >/dev/null 2>&1; then
  echo "gh установлен, но вход в GitHub не выполнен. Выполни:"
  echo "   gh auth login"
  echo "и запусти скрипт ещё раз."
  exit 1
fi

# ---------- репозиторий ----------

cd "$(dirname "$0")/.." || exit 1
remote=$(git remote get-url origin 2>/dev/null) || { echo "Не нашёл git remote «origin» — запусти скрипт из папки проекта UniHop."; exit 1; }
repo=$(printf '%s' "$remote" | sed -E 's#^(https://([^@/]+@)?|ssh://git@|git@)github\.com[:/]##; s#\.git$##; s#/$##')
if [[ ! $repo =~ ^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$ ]]; then
  echo "origin указывает не на GitHub: $remote"; exit 1
fi

echo
echo "Секреты кладутся в репозиторий: $repo"
echo "   (посмотреть: https://github.com/$repo/settings/secrets/actions)"
echo

# ---------- что обновлять ----------

existing=$(gh secret list --repo "$repo" 2>/dev/null | awk '{print $1}')
has_secret() { printf '%s\n' "$existing" | grep -qx "$1"; }

echo "Какие секреты обновить?"
echo "   1) все (UNSUBSCRIBE_SECRET — только если его ещё нет)"
echo "   2) только почта (GMAIL_USER)"
echo "   3) только пароль (GMAIL_APP_PASSWORD)"
echo "   4) только Firebase (FIREBASE_SERVICE_ACCOUNT)"
echo "   5) новый UNSUBSCRIBE_SECRET (старые ссылки «Отписаться» перестанут работать)"
echo "   6) только Telegram-бот (TELEGRAM_BOT_TOKEN)"
while :; do
  read -r -p "Выбери 1–6 [1]: " choice
  choice=$(trim "${choice:-1}")
  case $choice in 1|2|3|4|5|6) break ;; *) echo "Введи цифру от 1 до 6." ;; esac
done
do_user=0; do_pass=0; do_sa=0; do_unsub=0; do_tg=0
case $choice in
  1) do_user=1; do_pass=1; do_sa=1; do_unsub=1 ;;
  2) do_user=1 ;;
  3) do_pass=1 ;;
  4) do_sa=1 ;;
  5) do_unsub=1 ;;
  6) do_tg=1 ;;
esac

# ---------- GMAIL_USER ----------

if (( do_user )); then
  echo
  echo "— GMAIL_USER: адрес, с которого уходят письма"
  while :; do
    read -r -p "Адрес Gmail [$DEFAULT_GMAIL_USER] (Enter — оставить): " gmail_user
    gmail_user=$(trim "${gmail_user:-$DEFAULT_GMAIL_USER}")
    [[ $gmail_user =~ ^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$ ]] && break
    echo "   Это не похоже на адрес почты, попробуй ещё раз."
  done
  put_secret GMAIL_USER gmail_user
  unset gmail_user
fi

# ---------- GMAIL_APP_PASSWORD ----------

if (( do_pass )); then
  echo
  echo "— GMAIL_APP_PASSWORD"
  echo "   Нужен пароль приложения, не пароль от почты. Сначала включи двухэтапную проверку в этом аккаунте Google."
  echo "   Открываю $APP_PASSWORDS_URL — назови приложение, например, «UniHop» и нажми «Создать»."
  open_url "$APP_PASSWORDS_URL"
  while :; do
    read -r -s -p "   Вставь пароль приложения (ввод не виден; пусто — пропустить): " app_pass
    echo
    app_pass=${app_pass//[[:space:]]/}   # Google shows it as four groups of four letters
    if [[ -z $app_pass ]]; then echo "   Пропускаю GMAIL_APP_PASSWORD."; break; fi
    if [[ $app_pass =~ ^[A-Za-z]{16}$ ]]; then put_secret GMAIL_APP_PASSWORD app_pass; break; fi
    echo "   Нужно ровно 16 букв без пробелов, а получилось ${#app_pass} символов или есть не только буквы. Попробуй ещё раз."
  done
  unset app_pass
fi

# ---------- FIREBASE_SERVICE_ACCOUNT ----------

if (( do_sa )); then
  echo
  echo "— FIREBASE_SERVICE_ACCOUNT"
  echo "   Открываю настройки сервисных аккаунтов Firebase."
  echo "   Нажми Generate new private key, файл скачается в Загрузки."
  open_url "$SERVICE_ACCOUNT_URL"
  sa_file=''
  while :; do
    read -r -p "   Путь к скачанному .json (можно перетащить файл в это окно; пусто — пропустить): " raw_path
    if [[ -z $(trim "$raw_path") ]]; then echo "   Пропускаю FIREBASE_SERVICE_ACCOUNT."; break; fi
    sa_file=$(clean_path "$raw_path")
    if [[ ! -f $sa_file ]]; then echo "   Файл не найден: $sa_file"; sa_file=''; continue; fi
    if reason=$(check_service_account "$sa_file"); then break; fi
    echo "   Не подходит: $reason"; sa_file=''
  done
  if [[ -n $sa_file ]]; then
    if gh secret set FIREBASE_SERVICE_ACCOUNT --repo "$repo" < "$sa_file" >/dev/null; then
      echo "   ✓ FIREBASE_SERVICE_ACCOUNT сохранён"
      echo "   Ключ даёт полный доступ к базе. Копия теперь в GitHub; для Render можно позже скачать отдельный новый ключ."
      while :; do
        read -r -p "   Удалить файл ключа с компьютера? (y/n): " yn
        case $(trim "$yn") in
          y|Y|д|Д) rm -f -- "$sa_file" && echo "   Файл удалён." ; break ;;
          n|N|н|Н) echo "   Оставляю файл. Не клади его в папку проекта и никому не пересылай."; break ;;
          *) echo "   Ответь y или n." ;;
        esac
      done
    else
      echo "   ✗ Не удалось сохранить FIREBASE_SERVICE_ACCOUNT (ошибка gh выше)"; failed=1
    fi
  fi
fi

# ---------- UNSUBSCRIBE_SECRET ----------
# A random string that signs the «Отписаться» links. GitHub (sending) and Render (checking) must hold the same value,
# so a new one is made only when asked: otherwise links in emails already sent would stop working.

if (( do_unsub )); then
  echo
  echo "— UNSUBSCRIBE_SECRET: случайная строка, которой подписаны ссылки «Отписаться»"
  make_unsub=1
  if has_secret UNSUBSCRIBE_SECRET; then
    if [[ $choice == 1 ]]; then
      echo "   Уже есть — не трогаю, чтобы ссылки в отправленных письмах продолжали работать."
      echo "   Новый можно сделать только явно: запусти скрипт ещё раз и выбери 5."
      make_unsub=0
    else
      echo "   UNSUBSCRIBE_SECRET уже есть. С новым значением ссылки «Отписаться» во всех уже отправленных письмах перестанут работать."
      while :; do
        read -r -p "   Точно сделать новый? (y/n): " yn
        case $(trim "$yn") in
          y|Y|д|Д) break ;;
          n|N|н|Н) echo "   Оставляю старый."; make_unsub=0; break ;;
          *) echo "   Ответь y или n." ;;
        esac
      done
    fi
  fi
  if (( make_unsub )) && ! has_clipboard; then
    echo "   ✗ Не нашёл буфер обмена (pbcopy) — без него значение не передать на Render, не показывая его. Пропускаю."
    failed=1; make_unsub=0
  fi
  if (( make_unsub )); then
    if ! new_random_hex unsub_secret; then
      echo "   ✗ Не получилось сгенерировать строку (нужен openssl или node)."; failed=1
    elif printf '%s' "$unsub_secret" | gh secret set UNSUBSCRIBE_SECRET --repo "$repo" >/dev/null; then
      echo "   ✓ UNSUBSCRIBE_SECRET сгенерирован и сохранён в GitHub"
      printf '%s' "$unsub_secret" | copy_clipboard
      echo
      echo "   Значение скопировано в буфер обмена. Теперь то же значение нужно положить на Render:"
      echo "   Открой Render → сервис unihop-koyan → Environment → Add variable UNSUBSCRIBE_SECRET, вставь $(paste_keys), Save"
      echo "   (если UNSUBSCRIBE_SECRET там уже есть — нажми Edit и замени значение)."
      open_url 'https://dashboard.render.com/'
      while :; do
        read -r -p "   Нажми Enter, когда сохранишь на Render (c — скопировать ещё раз): " ans
        case $(trim "$ans") in
          c|C|с|С) printf '%s' "$unsub_secret" | copy_clipboard; echo "   Скопировал ещё раз." ;;
          *) break ;;
        esac
      done
      printf '' | copy_clipboard   # don't leave the secret in the clipboard
      echo "   Буфер обмена очищен."
    else
      echo "   ✗ Не удалось сохранить UNSUBSCRIBE_SECRET (ошибка gh выше)"; failed=1
    fi
    unset unsub_secret
  fi
fi

# ---------- TELEGRAM_BOT_TOKEN ----------

if (( do_tg )); then
  echo
  echo "— TELEGRAM_BOT_TOKEN: токен бота от @BotFather в Telegram"
  echo "   То же значение нужно на Render: сервис Қояна → Environment → TELEGRAM_BOT_TOKEN."
  while :; do
    read -r -s -p "   Вставь токен (ввод не виден; пусто — пропустить): " tg_token
    echo
    tg_token=$(trim "$tg_token")
    if [[ -z $tg_token ]]; then echo "   Пропускаю TELEGRAM_BOT_TOKEN."; break; fi
    if [[ $tg_token =~ ^[0-9]{6,12}:[A-Za-z0-9_-]{30,50}$ ]]; then put_secret TELEGRAM_BOT_TOKEN tg_token; break; fi
    echo "   Это не похоже на токен бота (цифры, двоеточие и длинная строка). Попробуй ещё раз."
  done
  unset tg_token
fi

# ---------- итог ----------

echo
echo "Секреты в $repo (gh показывает только имена, не значения):"
list=$(gh secret list --repo "$repo") || { echo "   Не получилось прочитать список секретов."; exit 1; }
printf '%s\n' "$list" | sed 's/^/   /'
echo
names=$(printf '%s\n' "$list" | awk '{print $1}')
missing=0
for name in GMAIL_USER GMAIL_APP_PASSWORD FIREBASE_SERVICE_ACCOUNT UNSUBSCRIBE_SECRET; do
  if printf '%s\n' "$names" | grep -qx "$name"; then echo "   ✓ $name на месте"; else echo "   ✗ $name нет"; missing=1; fi
done
echo "   На Render (сервис unihop-koyan → Environment) должны быть тот же UNSUBSCRIBE_SECRET и FIREBASE_SERVICE_ACCOUNT."
echo
if (( failed || missing )); then
  echo "Не всё на месте — запусти скрипт ещё раз и выбери нужный секрет."
  exit 1
fi
echo "Готово."
