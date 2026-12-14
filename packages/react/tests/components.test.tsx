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
