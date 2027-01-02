<script setup lang="ts">
import { identityOf } from '../domain/identities'
import type { Unit } from '../domain/types'
import type { Branch } from '../core/promotion'
import { treeLayout } from './treeLayout'
import { useTreeCamera } from './useTreeCamera'
import { glyph } from './skillGlyph'
import { group, bname, uyName } from '../domain/catalog'
import Icon from './Icon.vue'
import { formArt } from './formArt'
import { computed, watch, ref } from 'vue'

const p = defineProps<{
  units: (Unit & { artId?: string })[]
  selected: string
  full: boolean
  detail: boolean
  panelId: string
  tier: number
  current?: string
  guide?: string
  check?: (id: string) => string
}>()
defineEmits<{ choose: [id: string, tier?: number]; expand: []; dismiss: [] }>()
const single = computed(() => p.units.length === 1)
const spokes = computed(() =>
  single.value
    ? p.units[0].skills.map((skill, tier) => {
        const x = tier === 4 ? 500 : tier % 2 ? 785 : 215
        const y = tier === 4 ? 845 : tier > 1 ? 712 : 176
        return { skill, tier, x, y }
      })
    : [],
)
const expandButton = ref<HTMLButtonElement>()
const nodes = computed(() =>
  p.units.map((unit, k) => {
    const branch = k ? (unit as Branch) : undefined
    const blocked = branch && p.check ? !!p.check(unit.id) : false
    return {
      unit,
      k,
      branch,
      blocked,
      can: !!branch && !!p.check && !blocked,
      uy: uyName(unit.name),
      art: formArt(unit.artId ?? unit.id),
    }
  }),
)
const layout = computed(() => treeLayout(p.units))
const linear = computed(
  () =>
    !single.value && layout.value.points.every((point) => point.x === layout.value.points[0]?.x),
)
const traced = computed(() => layout.value.ancestors(p.selected))
const edges = computed(() =>
  layout.value.lines
    .map((line, j) => ({
      ...line,
      k: j + 1,
      blocked: nodes.value[j + 1].blocked,
      lit: traced.value.has(line.id),
    }))
    .sort((a, b) => Number(a.lit) - Number(b.lit)),
)
const junctions = computed(() => [...new Set(layout.value.lines.map((line) => line.from))])
const { host, fit, center, zoom, start, drag, end, guard, key, wheel, focus, focusPoint } =
  useTreeCamera(layout, () => p.selected)

watch(
  () => [p.full, p.detail] as const,
  ([full, detail], [wasFull]) => {
    if (full && !detail) host.value?.focus({ preventScroll: true })
    else if (wasFull && !full) expandButton.value?.focus({ preventScroll: true })
  },
  { flush: 'post' },
)
const king =
  'M13 32 33 47 48 20 63 47 83 32 74 67H22ZM24 75H72M30 82H66M48 43 55 52 48 61 41 52ZM43 12 48 7 53 12 48 17ZM9 23l3-4 4 4-4 4ZM80 23l4-4 3 4-3 4Z'
</script>
<template>
  <section
    ref="host"
    class="sky-map"
    :aria-label="single ? 'Bản đồ chiêu' : 'Cây Thăng Vị'"
    :class="{ 'sky-single': single, 'sky-linear': linear }"
    @click="detail && $emit('dismiss')"
    tabindex="0"
    @pointerdown="start"
    @pointermove="drag"
    @pointerup="end"
    @pointercancel="end"
    @lostpointercapture="end"
    @click.capture="guard"
    @wheel.prevent="wheel"
    @keydown="key"
  >
    <div class="sky-world" aria-hidden="true" v-once>
      <div class="sky-land"></div>
      <svg class="sky-stars" width="100%" height="100%"><use href="#tv-profile-stars" /></svg>
      <svg viewBox="0 0 700 700" class="sky-orbit" fill="none" stroke="#ffe6b3">
        <use href="#tv-profile-orbit" />
      </svg>
    </div>
    <div ref="plane" class="sky-plane">
      <svg
        class="sky-ways"
        :viewBox="'0 0 ' + layout.width + ' ' + layout.height"
        :style="{ width: layout.width / 10 + '%', height: layout.height / 10 + '%' }"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <g
          v-for="n in edges"
          :key="n.id"
          :class="[
            'sky-way',
            'sky-node-' + (n.k % 2 ? 1 : 2),
            { traced: n.lit, blocked: n.blocked },
          ]"
        >
          <path :d="n.path" stroke="#031627" stroke-width="10" opacity=".83" />
          <path :d="n.path" stroke="currentColor" stroke-width="8" opacity=".32" />
          <path :d="n.path" stroke="currentColor" stroke-width="2" />
          <path
            v-if="n.lit"
            :key="selected"
            class="sky-ink"
            :d="n.path"
            stroke="#fffcea"
            stroke-width="3"
            pathLength="1"
          />
        </g>
        <g
          v-for="(f, j) in junctions"
          :key="j"
          :transform="'translate(' + f.x + ' ' + (f.y - 145) + ')'"
        >
          <path d="M0 -41 21 0 0 41 -21 0Z" fill="#102438" stroke="#f1d393" stroke-width="3" />
          <path d="M0 -27 12 0 0 27 -12 0Z" fill="#f8d088" />
        </g>
      </svg>
      <svg
        v-if="single"
        viewBox="0 0 1000 1000"
        class="sky-ways sky-spokes"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <g v-for="s in spokes" :key="s.tier" :class="{ lit: tier === s.tier }">
          <path
            :d="'M500 435 Q' + s.x + ' 435 ' + s.x + ' ' + s.y"
            stroke="currentColor"
            stroke-width="5"
            opacity=".16"
          />
          <path
            :d="'M500 435 Q' + s.x + ' 435 ' + s.x + ' ' + s.y"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-dasharray="4 5"
          />
        </g>
      </svg>
      <div class="branch-tabs" role="group" :aria-label="single ? 'Dạng gốc' : 'Nhánh Thăng Vị'">
        <button
          v-for="{ unit, k, branch, blocked, can, uy, art } in nodes"
          :key="unit.id"
          type="button"
          :style="{ left: layout.points[k].x / 10 + '%', top: layout.points[k].y / 10 + '%' }"
          @focus="focus(unit.id)"
          :data-form="unit.id"
          :aria-pressed="selected === unit.id"
          :aria-current="current === unit.id ? 'true' : undefined"
          :class="[
            'sky-node',
            'sky-node-' + (!k ? 0 : k % 2 ? 1 : 2),
            { blocked, can, 'study-glow': guide === unit.id },
          ]"
          :aria-expanded="full ? detail && selected === unit.id : undefined"
          :aria-controls="detail ? panelId : undefined"
          @click.stop="$emit('choose', unit.id)"
        >
          <span class="sky-disc" aria-hidden="true">
            <svg viewBox="0 0 160 160" fill="none" stroke="currentColor">
              <circle cx="80" cy="80" r="68" stroke-width="1.5" />
              <circle
                cx="80"
                cy="80"
                r="63"
                stroke-dasharray="2 3.5"
                opacity=".85"
                stroke-width="3"
              />
              <circle cx="80" cy="80" r="58" stroke-width="1.4" />
              <circle cx="80" cy="80" r="49" opacity=".36" />
              <g v-for="j in 4" :key="j" :transform="'rotate(' + j * 90 + ' 80 80)'">
                <path
                  d="M51 18 70 11 80 2 90 11 109 18 87 15 80 23 73 15Z"
                  fill="#101c32"
                  stroke-width="1.7"
                />
                <path d="M80 8l4 5-4 5-4-5Z" fill="currentColor" />
              </g>
              <image
                v-if="art"
                class="form-art"
                :href="art"
                x="29"
                y="29"
                width="102"
                height="102"
              />
              <path
                v-else
                transform="translate(32 32)"
                :d="
                  identityOf(unit.id)?.emblem ??
                  (unit.king
                    ? king
                    : 'M48 10 80 29 74 66 48 86 22 66 16 29ZM48 26 62 47 48 68 34 47Z')
                "
                stroke-linejoin="round"
                stroke-width="3.6"
                stroke-linecap="round"
              />
            </svg>
          </span>
          <span class="sky-tag">
            <b :title="unit.name">{{ unit.name }}</b>
            <small>
              <Icon
                v-if="blocked || can || current === unit.id"
                :name="blocked ? 'lock' : 'check'"
                :size="14"
              />
              {{ branch?.tag ?? (unit.king ? 'TV0' : 'Tướng') }} ·
              {{
                current === unit.id
                  ? 'Hiện tại'
                  : branch
                    ? branch.min + ' Lực'
                    : group(unit.set).name
              }}
            </small>
            <small v-if="uy">{{ uy }}</small>
          </span>
        </button>
      </div>
      <div v-if="single" class="sky-skills" role="group" aria-label="Chiêu của dạng gốc">
        <button
          v-for="s in spokes"
          :key="s.tier"
          class="sky-skill"
          :class="{ decree: s.skill.type === 'I' }"
          type="button"
          :style="{ left: s.x / 10 + '%', top: s.y / 10 + '%' }"
          :aria-pressed="tier === s.tier"
          :aria-expanded="full ? detail && tier === s.tier : undefined"
          :aria-controls="detail ? panelId : undefined"
          @focus="focusPoint(s)"
          @click.stop="$emit('choose', units[0].id, s.tier)"
        >
          <span>
            <Icon :name="glyph(s.skill, s.tier)" :size="18" />
            {{ bname(s.tier, s.skill) }}
          </span>
          <b>{{ s.skill.name }}</b>
        </button>
      </div>
    </div>
    <div
      class="sky-tools zoom-tools"
      role="group"
      aria-label="Thu phóng"
      @pointerdown.stop
      @click.stop
    >
      <button v-if="full" type="button" aria-label="Thu nhỏ" title="Thu nhỏ (−)" @click="zoom(0.8)">
        <Icon name="minus" />
      </button>
      <button
        type="button"
        :aria-label="single ? 'Vừa bản đồ' : 'Vừa toàn cây'"
        title="Căn vừa bản đồ (Home)"
        class="sky-fit"
        @click="fit"
      >
        <Icon name="rotateKey" :size="16" />
        <span ref="readout">100%</span>
      </button>
      <button
        v-if="full"
        type="button"
        aria-label="Phóng to"
        title="Phóng to (+)"
        @click="zoom(1.25)"
      >
        <Icon name="plus" />
      </button>
      <button
        v-else
        type="button"
        aria-label="Đến quân đang xem"
        title="Đến quân đang xem"
        @click="center()"
      >
        <Icon name="target" :size="19" />
      </button>
    </div>
    <span class="sky-hint" aria-hidden="true">
      {{
        full && !detail
          ? single
            ? 'Chạm quân hoặc chiêu để xem thông tin'
            : 'Chạm huy hiệu để xem thông tin'
          : 'Kéo để di chuyển'
      }}
    </span>
    <div
      class="sky-tools fit-tools"
      role="group"
      aria-label="Chế độ xem"
      @pointerdown.stop
      @click.stop
    >
      <button
        v-if="full"
        type="button"
        aria-label="Đến quân đang xem"
        title="Đến quân đang xem"
        @click="center()"
      >
        <Icon name="target" :size="19" />
      </button>
      <button
        v-else
        ref="expandButton"
        class="sky-expand"
        type="button"
        aria-label="Toàn cảnh 2D"
        title="Phóng to bản đồ 2D"
        @click="$emit('expand')"
      >
        <Icon name="expand" :size="18" />
        <span>Toàn cảnh</span>
        2D
      </button>
    </div>
  </section>
</template>
