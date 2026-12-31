# HTML Layers

Both HTML types provide independent checkboxes under "Layers" in the toolbar. All layers are visible by default. Toggling changes visibility only; positions, topology, and full-diagram validation results remain intact.

| Category | Contents |
|---|---|
| Base connections | Data, control, interface, arrows, branch dots |
| Connection annotations | Net names, bit widths, and channel counts labeled on connections |
| Module names | Instance names, cell abbreviations, text inside devices |
| Functional descriptions | Module sublines, timing interval content |
| Clock cycles | T1 and other cycle numbers, cycle ranges, and complete lines containing cycle information |
| Titles and partitions | Main titles, panel titles, subtitles, and timing row names |
| Notes | Other annotations, legends, and free text |
| Magnification leaders | Detail-view pointers that carry no hardware signal |

Cycle suffixes separated by slashes or midpoints in partitions can be hidden independently; other mixed-text cycle matches take priority. Split text requiring independent switches into separate lines. The tenth item of a partition's notes entry may be net, module, description, clock, heading, or note; the ninth is owner, or null when unowned. Saving HTML from the editor and exporting SVG or PNG preserve selected visibility; saving IR preserves all design data. Static file compilation is fully visible by default.
