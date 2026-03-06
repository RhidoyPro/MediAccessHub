#!/bin/bash
DIR="$(cd "$(dirname "$0")" && pwd)"

# Launch Backend (Using single quotes handles the space in 'MediAccessHub 4')
osascript -e "tell application \"Terminal\" to do script \"cd '$DIR/app/backend' && npm start\""

# Launch Frontend
osascript -e "tell application \"Terminal\" to do script \"cd '$DIR/app/frontend' && npm start\""