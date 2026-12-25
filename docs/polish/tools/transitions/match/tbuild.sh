# transitions (FR fork): build a page to a test file beside the tracked one (not the tracked page). bash tbuild.sh siberia|going-home|gemini
R="$(cd "$(dirname "$0")/../../../../.." && pwd)"
case "$1" in
siberia) cd "$R" && python3 -B -c "import sys;sys.argv=['siberia/build.py'];s=open('siberia/build.py').read().replace(\"(r/'The-13th-Sign-Siberia.html')\",\"(r/'test-tr-Siberia.html')\");exec(compile(s,'siberia/build.py','exec'),{'__file__':'$R/siberia/build.py','__name__':'__main__'})";;
going-home) cd "$R/routes/going-home" && python3 -B ../../racekit/pack.py --out test-tr-Going-Home.html;;
gemini) cd "$R/routes/gemini" && python3 -B ../../racekit/pack.py --out test-tr-Gemini.html;;
esac
