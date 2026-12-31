<script setup lang="ts">
import { ref } from 'vue'
import { units } from '../domain/catalog'
import { realms, matchesOrigin } from '../domain/origins'
import Modal from './Modal.vue'
import Crest from './Crest.vue'
import Icon from './Icon.vue'
const selected = defineModel<string>({ required: true })
defineProps<{ collection?: 'book' | 'team' | 'saved' }>()
const open = ref(false)
function choose(value: string) {
  selected.value = value
  open.value = false
}
function size(place: string) {
  return units.value.filter((unit) => matchesOrigin(unit.id, place)).length
}
</script>
<template>
  <button
    class="origin-filter"
    type="button"
    aria-haspopup="dialog"
    :aria-expanded="open"
    :aria-label="selected ? 'Lọc xuất thân · ' + selected : 'Lọc xuất thân'"
    :title="selected || 'Thế giới, khu vực và quốc gia'"
    :class="{ filtered: !!selected }"
    @click="open = true"
  >
    <svg
      viewBox="0 0 32 32"
      width="23"
      height="23"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      stroke-width="1.7"
      stroke-linejoin="round"
    >
      <circle cx="16" cy="16" r="12.4" />
      <path d="M16 4C8 10 8 22 16 28M16 4C24 10 24 22 16 28M5 11Q16 15 27 11M5 21Q16 17 27 21" />
      <path d="m23 7 1.7-5L26 6l4 1-4 1.8-1.4 4L23 9l-4-1Z" fill="#84edda" stroke="#ffd38e" />
    </svg>
    <span>{{ selected || 'Xuất thân' }}</span>
  </button>
  <Modal v-if="open" title="Lọc xuất thân" @close="open = false">
    <div class="origin-choice">
      <p v-if="collection === 'book'">Hiện bộ và pack có ít nhất một quân thuộc nơi đã chọn.</p>
      <p v-else-if="collection">
        Hiện {{ collection === 'saved' ? 'đội đã lưu' : 'đội' }} có ít nhất một quân thuộc nơi đã
        chọn.
      </p>
      <template v-for="world in realms" :key="world.name">
        <div class="realm-line" v-for="(region, index) in world.regions" :key="region.name">
          <div class="realm-parents">
            <button
              v-if="index === 0"
              type="button"
              :aria-pressed="selected === world.name"
              @click="choose(world.name)"
            >
              <Icon name="tree" :size="23" />
              <span>
                Thế giới
                <b>{{ world.name }}</b>
              </span>
            </button>
            <button
              type="button"
              :aria-pressed="selected === region.name"
              @click="choose(region.name)"
            >
              <Icon name="peaks" :size="23" />
              <span>
                Khu vực
                <b>{{ region.name }}</b>
              </span>
            </button>
          </div>
          <h3>Quốc gia</h3>
          <div class="realm-countries">
            <button
              type="button"
              v-for="country in region.countries"
              :key="country.name"
              :data-land="country.name"
              :aria-pressed="selected === country.name"
              @click="choose(country.name)"
              :style="{ '--paint': country.paint }"
            >
              <Crest :kind="country.crest" />
              <b>{{ country.name }}</b>
              <small>{{ size(country.name) }} quân</small>
            </button>
          </div>
        </div>
      </template>
      <button type="button" class="all-realms" :aria-pressed="!selected" @click="choose('')">
        Mọi xuất thân
      </button>
    </div>
  </Modal>
</template>
<style>
body#tv-game :is(#app #main.shell, dialog.formation) button.origin-filter {
  display: flex;
  flex: none;
  justify-content: center;
  align-items: center;
  min-width: 0;
  padding: 7px 15px;
  min-height: 42px;
  gap: 7px;
  background: var(--vh-tab);
  color: #ffe3a4;
  border: none;
  border-radius: 0;
  font-size: 15px;
  white-space: nowrap;
  box-shadow: none;
}
body#tv-game :is(#app #main.shell, dialog.formation) button.origin-filter.filtered {
  background: var(--vh-gold);
  color: #3b210f;
  text-shadow: none;
}
body#tv-game :is(#app #main.shell, dialog.formation) button.origin-filter:hover {
  filter: brightness(1.15);
}
body#tv-game .origin-choice {
  display: grid;
  gap: 15px;
  text-align: center;
  color: #e0edff;
}
.origin-choice p {
  font-size: 15px;
  margin: 0;
  color: #d4e4f1;
}
.origin-choice .realm-line {
  display: grid;
  gap: 12px;
}
.origin-choice .realm-line h3 {
  color: #ffe3ac;
  font: 700 20px/1.25 var(--serif);
  margin: 4px 0 0;
}
.origin-choice .realm-parents,
.origin-choice .realm-countries {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.origin-choice .realm-countries {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
.origin-choice .realm-parents button:only-child {
  grid-column: 1 / -1;
}
@media (max-width: 510px) {
  .origin-choice .realm-countries {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
body#tv-game dialog[open] .origin-choice button {
  min-width: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  background: linear-gradient(155deg, #1a3b55, #08182e);
  color: #daf0ff;
  padding: 12px 6px;
  border: 1px solid #768597;
  border-radius: 14px;
  box-shadow:
    inset 0 0 0 3px #09162a,
    inset 0 0 0 4px #c3995f44;
}
body#tv-game dialog[open] .origin-choice button:is(:hover, :focus-visible, [aria-pressed='true']) {
  border-color: #ffe4a3;
  background: linear-gradient(160deg, #246765, #0d2341);
  box-shadow:
    inset 0 0 0 3px #09162a,
    inset 0 0 0 4px #c3995fd4;
}
body#tv-game dialog[open] .origin-choice .realm-countries button {
  flex-direction: column;
  gap: 4px;
  padding: 12px 2px 15px;
}
body#tv-game dialog[open] .origin-choice .dv-crest {
  width: clamp(42px, 12vw, 64px);
  height: auto;
}
.origin-choice :is(small, span) {
  color: #b9d6e9;
  font:
    700 14px/1.42 Nunito,
    sans-serif;
}
.origin-choice button b {
  display: block;
  color: #ffe3ac;
  font: 700 clamp(15px, 4.1vw, 21px) / 1.3 var(--serif);
}
body#tv-game dialog[open] .origin-choice .all-realms {
  justify-self: center;
  min-width: 172px;
  background: var(--vh-tab);
  color: #ffdfa4;
  border: none;
  box-shadow: none;
}
body#tv-game dialog[open] .origin-choice .all-realms[aria-pressed='true'] {
  background: var(--vh-gold);
  color: #39230f;
}
body#tv-game .origin-lookup {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 8px;
  flex: 1;
}
body#tv-game .origin-lookup .finder {
  min-width: 0;
  flex: 1;
}
#app #main.shell .library-bar .origin-lookup {
  flex: 1 1 250px;
}
body#tv-game dialog.muster .origin-lookup {
  max-width: 465px;
}
@media (min-width: 1031px) {
  #app #main.shell .tools:has(.origin-filter) {
    grid-template-columns: repeat(4, minmax(0, 1fr)) auto;
  }
}
@media (max-width: 1030px) {
  #app #main.shell .tools:has(.origin-filter) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  #app #main.shell .tools:has(.origin-filter) > .textbtn {
    grid-column: 1/-1;
    justify-self: center;
  }
}
@media (max-width: 970px) {
  body#tv-game dialog.muster .origin-lookup {
    max-width: none;
    width: 100%;
  }
  #app #main.shell .library-bar .origin-lookup {
    flex: 1 1 auto;
  }
}
@media (max-width: 810px) {
  #app #main.shell .library-bar .origin-lookup {
    flex: 0 1 auto;
    width: 100%;
  }
}
@media (max-width: 680px), (max-height: 500px) {
  body#tv-game
    :is(#app #main.shell, dialog.formation)
    :is(.origin-lookup, .vault-tools)
    button.origin-filter {
    padding: 6px 12px;
    min-height: 40px;
    gap: 4px;
    font-size: 14px;
  }
  body#tv-game :is(.origin-lookup, .vault-tools) button.origin-filter svg {
    display: none;
  }
  body#tv-game
    :is(#app #main.shell, dialog.formation)
    .vault-tools
    button.origin-filter:not(.filtered)
    span {
    display: none;
  }
  body#tv-game
    :is(#app #main.shell, dialog.formation)
    .vault-tools
    button.origin-filter:not(.filtered)
    svg {
    display: block;
  }
}
@media (max-width: 380px) {
  body#tv-game dialog[open] .origin-choice .realm-parents button {
    gap: 5px;
  }
  .origin-choice .realm-countries,
  .origin-choice .realm-parents {
    gap: 6px;
  }
  .origin-choice button b {
    font-size: 14px;
  }
  .origin-choice .realm-parents .ic {
    display: none;
  }
}
</style>
