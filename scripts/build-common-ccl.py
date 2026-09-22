"""Compatibility entry point; build after the three approved framework editors."""
from pathlib import Path
import subprocess
subprocess.run(['node', str(Path(__file__).with_name('build-common-editor.cjs'))], check=True)
