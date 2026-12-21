"""What the courtyard's daylight adds to a yard pack (opening/build.py calls day_assets and merges the result into its yard data).

The courtyard's walls, roofs, lawns, bark and ivy are painted in its shaders and in art.js, by day as by night, so they need no pictures:
the dict is empty. The hours themselves (HOURS in layout.js, setHour in courtyard.js) travel with the scripts. If a surface ever needs a
file again, put its key here and read it from DATA in the courtyard's own scripts.
"""


def day_assets(root):
    """root: the repository folder (it holds courtyard/). Returns a dict to merge into the yard's DATA: {} for the painted surfaces."""
    return {}
