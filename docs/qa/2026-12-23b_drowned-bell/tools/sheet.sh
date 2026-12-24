# Usage: sheet.sh <dir> <out.jpg> [cols=6] [w=320] [glob=f_*.jpg] : contact sheet of the frames
montage() { ffmpeg -y -loglevel error -pattern_type glob -i "$1/${5:-f_*.jpg}" -vf "scale=${4:-320}:-1,tile=${3:-6}x$(( ($(ls $1/${5:-f_*.jpg} | wc -l) + ${3:-6} - 1) / ${3:-6} ))" -frames:v 1 -q:v 4 "$2"; }; montage "$@"
