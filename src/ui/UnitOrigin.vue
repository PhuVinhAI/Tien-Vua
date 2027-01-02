<script setup lang="ts">
import { shallowRef } from 'vue'
import type { OriginProfile } from '../domain/origins'
import Icon from './Icon.vue'
import Crest from './Crest.vue'
import Modal from './Modal.vue'

defineProps<{ origin: OriginProfile; formName?: string; formArt?: string }>()
const open = shallowRef<OriginProfile['places'][number]>()
</script>
<template>
  <section class="unit-origin" aria-label="Xuất thân" :style="{ '--paint': origin.country.paint }">
    <div class="heritage-seal" aria-hidden="true">
      <svg viewBox="0 0 300 110" fill="none" stroke="currentColor" stroke-width="1.5">
        <path
          d="M98 62Q54 69 16 43q36 6 72 2l15 7m-10 1Q61 56 37 50m59 20L62 75l13-8m127-5q44 7 82-19-36 6-72 2l-15 7m10 1q32 3 56-3m-59 20 34 5-13-8"
        />
        <path d="m9 43 5-5 5 5-5 5Zm272 0 5-5 5 5-5 5Z" fill="currentColor" />
        <circle cx="150" cy="55" r="50" stroke-opacity=".45" />
        <circle cx="150" cy="55" r="54" stroke-dasharray="2 8" stroke-opacity=".55" />
      </svg>
      <img v-if="formArt" class="form-art" :src="formArt" alt="" draggable="false" />
      <Crest v-else :kind="origin.country.crest" />
    </div>
    <div class="origin-person">
      <div class="origin-real">
        <span>Tên thật</span>
        <strong>{{ origin.realName }}</strong>
      </div>
      <div v-if="formName" class="origin-form">Tên dạng · {{ formName }}</div>
      <p class="origin-bio">{{ origin.bio }}</p>
    </div>
    <div class="origin-links">
      <button
        v-for="entry in origin.places"
        :key="entry.label"
        class="origin-link"
        :data-place="entry.icon"
        type="button"
        aria-haspopup="dialog"
        :aria-label="entry.label + ' · ' + entry.place.name"
        @click="open = entry"
      >
        <svg
          class="origin-scene"
          viewBox="0 0 180 56"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <g v-if="entry.icon === 'world'" fill="currentColor">
            <path d="M113 6a19 19 0 1 0 16 29A20 20 0 0 1 113 6Z" opacity=".52" />
            <path
              d="m22 18 2 4 4 2-4 1-2 5-1-5-5-1 5-2zm59-9 1 5 5 1-5 2-1 5-2-5-4-2 4-1zm52 8 2 4 4 1-4 2-2 4-1-4-4-2 4-1zM63 33l2 5 6 2-6 2-2 6-2-6-6-2 6-2Z"
            />
            <g fill="none" stroke="currentColor" opacity=".65">
              <ellipse cx="104" cy="28" rx="67" ry="10" transform="rotate(-17 104 28)" />
              <path d="M20 48 42 36l14-16 25-5 15 11" />
            </g>
            <circle cx="42" cy="36" r="2" />
            <circle cx="56" cy="20" r="2" />
            <circle cx="96" cy="26" r="2" />
          </g>
          <g v-else-if="entry.icon === 'peaks'" fill="currentColor">
            <path d="M0 48 30 25l9 6L58 14l25 15L104 6l20 23 8-4 25 16 23-7v22H0Z" opacity=".35" />
            <path d="m39 31 19-17-3 11 8 5-8-2-9 9Zm44-2 21-23 20 23-15-9-4 3-3-6-5 10-5-2Z" />
            <path d="M5 56 45 40l7 3 24-18 26 19 24-10 42 22Z" fill="#091f36" />
            <path d="M26 50 57 38l-5 5 24-18-7 13 5 1-14 9Zm68 2 32-18-8 8 15 9Z" opacity=".8" />
            <path d="M75 44h42m-8-4h37M34 23h17M25 27h15" stroke="currentColor" />
          </g>
          <g v-else fill="currentColor">
            <path d="M3 54 35 41 56 46 79 36 132 44 167 39 180 56H0Z" opacity=".38" />
            <path
              d="M38 56V37h9V24l-4 1 10-15 10 15-4-1v10h11v-8h8V15l-4 1 10-14 10 14-4-1v11h7v9h10V22l-3 1 9-14 9 14-4-1v14h8v-6h6v6h6v-6h6v26H97V43l-9-7-9 7v13Z"
              opacity=".72"
            />
            <path d="M53 10V4l15 2-15 2M113 9V3l12 2-12 2Z" />
            <path d="M53 26v7m31-15v7m29 1v7M66 43v6m47-6v6" stroke="#061326" stroke-width="3" />
          </g>
        </svg>
        <span class="origin-medal" aria-hidden="true">
          <Crest v-if="entry.icon === 'banner'" :kind="origin.country.crest" />
          <Icon v-else :name="entry.icon" :size="21" />
        </span>
        <span class="origin-label">{{ entry.label }}</span>
        <strong>{{ entry.place.name }}</strong>
        <Icon name="more" :size="17" />
      </button>
    </div>
  </section>
  <Modal v-if="open" :title="open.label" @close="open = undefined">
    <section class="place-description" :style="{ '--paint': origin.country.paint }">
      <Crest v-if="open.icon === 'banner'" :kind="origin.country.crest" />
      <Icon v-else :name="open.icon" :size="45" />
      <h3>{{ open.place.name }}</h3>
      <p>{{ open.place.bio }}</p>
    </section>
  </Modal>
</template>
