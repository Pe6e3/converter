# 📥 Установка FFmpeg

Для полноценной работы приложения конвертации видео необходимо установить FFmpeg.

## 🍎 macOS

### Способ 1: Homebrew (рекомендуется)
```bash
# Установка Homebrew (если не установлен)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Установка FFmpeg
brew install ffmpeg

# Проверка установки
ffmpeg -version
```

### Способ 2: MacPorts
```bash
# Установка MacPorts (если не установлен)
# Скачайте с https://www.macports.org/install.php

# Установка FFmpeg
sudo port install ffmpeg

# Проверка установки
ffmpeg -version
```

### Способ 3: Скачивание готового бинарного файла
1. Перейдите на https://evermeet.cx/ffmpeg/
2. Скачайте последнюю версию для macOS
3. Распакуйте архив
4. Переместите `ffmpeg` в `/usr/local/bin/`
5. Сделайте исполняемым: `chmod +x /usr/local/bin/ffmpeg`

## 🪟 Windows

### Способ 1: Chocolatey
```cmd
# Установка Chocolatey (если не установлен)
# Запустите PowerShell от имени администратора и выполните:
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))

# Установка FFmpeg
choco install ffmpeg

# Проверка установки
ffmpeg -version
```

### Способ 2: Скачивание готового бинарного файла
1. Перейдите на https://www.gyan.dev/ffmpeg/builds/
2. Скачайте "ffmpeg-release-essentials.zip"
3. Распакуйте архив
4. Скопируйте папку `ffmpeg-*` в `C:\ffmpeg`
5. Добавьте `C:\ffmpeg\bin` в переменную PATH

### Способ 3: Scoop
```cmd
# Установка Scoop (если не установлен)
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
irm get.scoop.sh | iex

# Установка FFmpeg
scoop install ffmpeg

# Проверка установки
ffmpeg -version
```

## 🐧 Linux

### Ubuntu/Debian
```bash
# Обновление пакетов
sudo apt update

# Установка FFmpeg
sudo apt install ffmpeg

# Проверка установки
ffmpeg -version
```

### CentOS/RHEL/Fedora
```bash
# CentOS/RHEL 7
sudo yum install epel-release
sudo yum install ffmpeg ffmpeg-devel

# CentOS/RHEL 8+
sudo dnf install ffmpeg ffmpeg-devel

# Fedora
sudo dnf install ffmpeg ffmpeg-devel

# Проверка установки
ffmpeg -version
```

### Arch Linux
```bash
# Установка FFmpeg
sudo pacman -S ffmpeg

# Проверка установки
ffmpeg -version
```

## 🔍 Проверка установки

После установки проверьте, что FFmpeg доступен:

```bash
ffmpeg -version
```

Вы должны увидеть что-то вроде:
```
ffmpeg version 5.1.2 Copyright (c) 2000-2022 the FFmpeg developers
built with gcc 11 (Ubuntu 11.3.0-1ubuntu1~22.04)
...
```

## 🚨 Устранение проблем

### FFmpeg не найден в PATH
```bash
# macOS/Linux
echo $PATH
which ffmpeg

# Windows
echo %PATH%
where ffmpeg
```

### Ошибка "command not found"
1. Убедитесь, что FFmpeg установлен
2. Проверьте переменную PATH
3. Перезапустите терминал/командную строку
4. Перезагрузите компьютер

### Ошибки с кодеками
```bash
# Проверка доступных кодеков
ffmpeg -codecs

# Проверка доступных форматов
ffmpeg -formats
```

## 📚 Дополнительные ресурсы

- [Официальный сайт FFmpeg](https://ffmpeg.org/)
- [Документация FFmpeg](https://ffmpeg.org/documentation.html)
- [FFmpeg Wiki](https://trac.ffmpeg.org/)
- [Примеры команд FFmpeg](https://trac.ffmpeg.org/wiki/Examples)

## ✅ После установки

После успешной установки FFmpeg:

1. Перезапустите приложение конвертера
2. Проверьте, что FFmpeg определяется автоматически
3. Попробуйте конвертировать тестовый файл

Приложение автоматически обнаружит установленный FFmpeg и начнет использовать его для конвертации видео файлов.
