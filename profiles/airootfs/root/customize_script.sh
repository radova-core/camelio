#!/usr/bin/env bash
curl -L -o ~/radova.asc https://raw.githubusercontent.com/radova-core/casteral/refs/heads/main/public/radova.asc
sudo pacman-key --add ~/radova.asc
sudo pacman-key --lsign-key B8156841F6AA42A7