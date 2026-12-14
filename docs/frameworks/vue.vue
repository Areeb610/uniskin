<script setup>
import { ref } from "vue";

const TABS = [
  { id: "general", label: "General", body: "Name, language and time zone." },
  { id: "billing", label: "Billing", body: "Plan and invoices." },
];

const active = ref(0);
const tabs = ref([]);
const dialog = ref(null);

function onKeydown(event) {
  const next = {
    ArrowRight: (active.value + 1) % TABS.length,
    ArrowLeft: (active.value - 1 + TABS.length) % TABS.length,
    Home: 0,
    End: TABS.length - 1,
  }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  active.value = next;
  tabs.value[next].focus();
}
</script>

<template>
  <div class="ui-tabs ui-soft" role="tablist" aria-label="Settings">
    <button
      v-for="(tab, index) in TABS"
      :key="tab.id"
      :ref="(el) => (tabs[index] = el)"
      class="ui-tab"
      type="button"
      role="tab"
      :id="`tab-${tab.id}`"
      :aria-controls="`panel-${tab.id}`"
      :aria-selected="index === active"
      :tabindex="index === active ? 0 : -1"
      @click="active = index"
      @keydown="onKeydown"
    >
      {{ tab.label }}
    </button>
  </div>
  <div
    v-for="(tab, index) in TABS"
    :key="tab.id"
    role="tabpanel"
    :id="`panel-${tab.id}`"
    :aria-labelledby="`tab-${tab.id}`"
    :hidden="index !== active"
  >
    {{ tab.body }}
  </div>

  <button class="ui-button ui-danger" type="button" @click="dialog.showModal()">Delete project</button>
  <dialog ref="dialog" class="ui-modal" aria-label="Delete project">
    <div class="ui-modal-box ui-danger">
      <p>This cannot be undone.</p>
      <form method="dialog">
        <button class="ui-button ui-ghost">Cancel</button>
        <button class="ui-button ui-danger">Delete</button>
      </form>
    </div>
  </dialog>
</template>
