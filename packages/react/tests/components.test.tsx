import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { INTENTS, SIZES, STATES, STYLES, VOCABULARY } from "uniskin/adapter";
import * as ui from "../src/index";

const KNOWN = new Set([...VOCABULARY, ...INTENTS, ...STYLES, ...SIZES, ...STATES].map((n) => `ui-${n}`));

const everything = renderToStaticMarkup(
  <>
    <ui.Button variant="outlined" color="error" size="small" loading>Delete</ui.Button>
    <ui.Button variant="tonal" color="info" size="large" href="/x">Go</ui.Button>
    <ui.Card><ui.CardHeader title="T" subheader="S" /><ui.CardContent /><ui.CardActions /></ui.Card>
    <ui.Alert severity="warning" onClose={() => {}}>Late</ui.Alert>
    <ui.Chip label="Paid" color="success" size="small" onDelete={() => {}} />
    <ui.CircularProgress /><ui.LinearProgress value={5} variant="determinate" />
    <ui.Skeleton /><ui.Skeleton variant="circular" /><ui.Skeleton variant="rounded" />
    <ui.TextField label="Name" helperText="Required" error />
    <ui.TextField select size="small"><option>A</option></ui.TextField>
    <ui.TextField multiline startAdornment="$" />
    <ui.Checkbox /><ui.Radio /><ui.Switch /><ui.Divider />
    <ui.Dialog open={false}><ui.DialogTitle>T</ui.DialogTitle></ui.Dialog>
    <ui.Tabs value="a" onChange={() => {}}><ui.Tab value="a" label="A" /></ui.Tabs>
    <ui.TableContainer><ui.Table><ui.TableBody><ui.TableRow><ui.TableCell /></ui.TableRow></ui.TableBody></ui.Table></ui.TableContainer>
    <ui.ButtonGroup variant="outlined" color="success"><ui.Button>One</ui.Button><ui.Button>Two</ui.Button></ui.ButtonGroup>
    <ui.Fab color="primary">+</ui.Fab>
    <ui.Link href="/docs">Docs</ui.Link>
    <ui.Snackbar open message="Saved" severity="success" />
    <ui.Badge badgeContent={3} color="error"><ui.IconButton aria-label="Mail" /></ui.Badge>
    <ui.AppBar color="primary"><ui.Toolbar><ui.NavbarBrand href="/">App</ui.NavbarBrand><ui.NavbarNav><ui.NavbarLink href="/a">A</ui.NavbarLink></ui.NavbarNav><ui.NavbarActions /></ui.Toolbar></ui.AppBar>
    <ui.Breadcrumbs><ui.Link href="/">Home</ui.Link><span>Here</span></ui.Breadcrumbs>
    <ui.Pagination count={20} page={7} />
    <ui.Slider value={40} min={0} max={100} />
    <ui.Rating value={3.5} readOnly /><ui.Rating defaultValue={2} />
    <ui.ToggleButtonGroup value={["b"]}><ui.ToggleButton value="b">Bold</ui.ToggleButton><ui.ToggleButton value="i">Italic</ui.ToggleButton></ui.ToggleButtonGroup>
    <ui.List><ui.ListSubheader>Group</ui.ListSubheader><ui.ListItem><ui.ListItemText primary="Row" /></ui.ListItem><ui.ListItem><ui.ListItemButton selected>Go</ui.ListItemButton></ui.ListItem></ui.List>
    <ui.Timeline><ui.TimelineItem><ui.TimelineSeparator /><ui.TimelineContent><ui.TimelineTime dateTime="2026-12-01">Now</ui.TimelineTime><ui.TimelineTitle>Did a thing</ui.TimelineTitle></ui.TimelineContent></ui.TimelineItem></ui.Timeline>
    <ui.SimpleTreeView aria-label="Files"><ui.TreeItem itemId="src" label="src"><ui.TreeItem itemId="index" label="index.ts" selected /></ui.TreeItem></ui.SimpleTreeView>
    <ui.Stack spacing={2}><span>A</span><span>B</span></ui.Stack>
    <ui.Container maxWidth="sm"><span>Contained</span></ui.Container>
  </>,
);

describe("@uniskin/react", () => {
  it("only emits documented ui-* classes", () => {
    const used = [...everything.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1]!.split(" ")).filter((c) => c.startsWith("ui-"));
    expect(used.length).toBeGreaterThan(20);
    expect([...new Set(used.filter((c) => !KNOWN.has(c)))]).toEqual([]);
  });

  it("maps MUI props to classes and accessible state", () => {
    expect(everything).toContain('class="ui-button ui-outline ui-danger ui-sm ui-loading"');
    expect(everything).toContain('aria-busy="true"');
    expect(everything).toContain('href="/x"');
    expect(everything).toContain('aria-invalid="true"');
  });
});

describe("Grid", () => {
  const html = renderToStaticMarkup(
    <ui.Grid container columnSpacing={2} rowSpacing={1}>
      <ui.Grid item xs={12} md={6} className="p-0">
        <ui.Grid container>
          <ui.Grid item xs={4} />
        </ui.Grid>
      </ui.Grid>
    </ui.Grid>,
  );

  it("carries spans up through the breakpoints, as MUI does", () => {
    expect(html).toMatch(/--usk-w-xs:100%;[^"]*--usk-w-sm:100%;[^"]*--usk-w-md:50%;[^"]*--usk-w-xl:50%/);
  });

  it("gives items the container's gaps and keeps className", () => {
    expect(html).toContain("--usk-col:calc(var(--mui-spacing, 8px) * 2)");
    expect(html).toContain("--usk-pl:calc(var(--mui-spacing, 8px) * 2)");
    expect(html).toContain('class="usk-grid-item p-0"');
  });

  it("does not let a nested item inherit its parent's span", () => {
    expect(html).toMatch(/--usk-w-xs:33\.3333%/);
    expect(html).toContain("--usk-pl:calc(var(--mui-spacing, 8px) * 0)");
  });
});

describe("React 18 and forms", () => {
  it("radios take name and checked state from their group", () => {
    const html = renderToStaticMarkup(
      <ui.RadioGroup name="size" value="l">
        <ui.Radio value="s" />
        <ui.Radio value="l" />
      </ui.RadioGroup>,
    );
    expect(html.match(/name="size"/g)).toHaveLength(2);
    expect(html.match(/checked=""/g)).toHaveLength(1);
  });
});

describe("new component families", () => {
  it("maps toast, tag, navbar, pagination and timeline markup", () => {
    expect(everything).toContain('class="ui-toast ui-success"');
    expect(everything).toContain('class="ui-tag ui-success ui-sm"');
    expect(everything).toContain('class="ui-tag-remove"');
    expect(everything).toContain('class="ui-navbar ui-primary"');
    expect(everything).toContain('class="ui-navbar-inner"');
    expect(everything).toContain('class="ui-pagination"');
    expect(everything).toContain('aria-current="page"');
    expect(everything).toContain('class="ui-timeline"');
    expect(everything).toContain('aria-hidden="true" class="ui-timeline-marker"');
  });

  it("wires toggles, slider fill, rating radios and the tree", () => {
    expect(everything).toContain('class="ui-toggle-group"');
    expect(everything).toContain('aria-pressed="true"');
    expect(everything).toContain('--ui-slider-fill:40%');
    expect(everything).toContain('--ui-rating-value:3.5');
    expect(everything).toContain('class="ui-rating-star"');
    expect(everything).toContain('role="tree"');
    expect(everything).toContain('role="treeitem"');
    expect(everything).toContain('role="group"');
  });

  it("inherits variant, color and size from ButtonGroup", () => {
    const html = renderToStaticMarkup(
      <ui.ButtonGroup variant="outlined" color="error" size="small" disabled>
        <ui.Button>A</ui.Button>
      </ui.ButtonGroup>,
    );
    expect(html).toContain('class="ui-button ui-outline ui-danger ui-sm"');
    expect(html).toContain("disabled");
  });
});

describe("Menu items switch roles by context", () => {
  it("renders an option in Select and a menuitem in Menu", () => {
    const option = renderToStaticMarkup(<ui.MenuItem value="a">A</ui.MenuItem>);
    expect(option).toContain("<option");
    const item = renderToStaticMarkup(
      <ui.Menu open>
        <ui.MenuItem onClick={() => {}}>Rename</ui.MenuItem>
      </ui.Menu>,
    );
    expect(item).toContain('role="menuitem"');
    expect(item).toContain('class="ui-menu-item"');
    expect(item).toContain('role="menu"');
  });
});

describe("Autocomplete uses the combobox vocabulary", () => {
  it("emits ui-combobox parts and ui-tag chips", () => {
    const html = renderToStaticMarkup(
      <ui.Autocomplete multiple options={[{ label: "A" }]} value={[{ label: "A" }]} />,
    );
    expect(html).toContain('class="ui-combobox"');
    expect(html).toContain('class="ui-combobox-input"');
    expect(html).toContain('class="ui-tag ui-soft"');
    expect(html).toContain('class="ui-tag-remove"');
    expect(html).toContain('class="ui-combobox-trigger"');
  });
});

describe("forms and structure", () => {
  const html = renderToStaticMarkup(
    <>
      <ui.Autocomplete multiple limitTags={1} options={[{ label: "A" }, { label: "B" }]} value={[{ label: "A" }, { label: "B" }]} renderInput={() => <ui.TextField label="Sites" />} />
      <ui.Stepper activeStep={1}>
        <ui.Step><ui.StepLabel>One</ui.StepLabel></ui.Step>
        <ui.Step><ui.StepLabel>Two</ui.StepLabel></ui.Step>
      </ui.Stepper>
      <ui.Accordion defaultExpanded><ui.AccordionSummary>S</ui.AccordionSummary><ui.AccordionDetails>D</ui.AccordionDetails></ui.Accordion>
      <ui.Select value="a" onChange={() => {}} label="Kind"><ui.MenuItem value="a">A</ui.MenuItem></ui.Select>
    </>,
  );

  it("reads renderInput for the label and limits tags", () => {
    expect(html).toContain(">Sites</label>");
    expect(html).toContain("+1");
    expect(html).toContain('role="combobox"');
  });

  it("marks steps, opens the accordion and renders a native select", () => {
    expect(html).toContain('data-state="completed"');
    expect(html).toContain('aria-current="step"');
    expect(html).toContain('<details open=""');
    expect(html).toContain('<option value="a" selected="">A</option>');
  });
});
