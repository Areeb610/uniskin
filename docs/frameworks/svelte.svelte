<script>
  const TABS = [
    { id: "general", label: "General", body: "Name, language and time zone." },
    { id: "billing", label: "Billing", body: "Plan and invoices." },
  ];

  let active = $state(0);
  let tabs = [];
  let dialog;

  function onkeydown(event) {
    const next = {
      ArrowRight: (active + 1) % TABS.length,
      ArrowLeft: (active - 1 + TABS.length) % TABS.length,
      Home: 0,
      End: TABS.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    active = next;
    tabs[next].focus();
  }
</script>

<div class="ui-tabs ui-soft" role="tablist" aria-label="Settings">
  {#each TABS as tab, index (tab.id)}
    <button
      bind:this={tabs[index]}
      class="ui-tab"
      type="button"
      role="tab"
      id="tab-{tab.id}"
      aria-controls="panel-{tab.id}"
      aria-selected={index === active}
      tabindex={index === active ? 0 : -1}
      onclick={() => (active = index)}
      {onkeydown}
    >
      {tab.label}
    </button>
  {/each}
</div>
{#each TABS as tab, index (tab.id)}
  <div role="tabpanel" id="panel-{tab.id}" aria-labelledby="tab-{tab.id}" hidden={index !== active}>
    {tab.body}
  </div>
{/each}

<button class="ui-button ui-danger" type="button" onclick={() => dialog.showModal()}>Delete project</button>
<dialog bind:this={dialog} class="ui-modal" aria-label="Delete project">
  <div class="ui-modal-box ui-danger">
    <p>This cannot be undone.</p>
    <form method="dialog">
      <button class="ui-button ui-ghost">Cancel</button>
      <button class="ui-button ui-danger">Delete</button>
    </form>
  </div>
</dialog>
