<script setup lang="ts">
import { paths, detail } from './paths'
defineProps<{ kind: string; title: string; subtitle?: string }>()
</script>
<template>
  <svg class="mount" viewBox="0 0 190 100" aria-hidden="true">
    <circle cx="122" cy="55" r="43" fill="currentColor" opacity=".3" />
    <path d="M58 58h60l-9-4H79m26-22h74l-24-5h-37M2 78h39" fill="none" stroke="currentColor" />
    <path
      fill="currentColor"
      opacity=".45"
      d="M0 100 42 57 64 65 102 46 134 74 185 46 212 69v34z"
    />
    <g v-if="kind === 'moon'">
      <g transform="translate(88,10)" fill="currentColor">
        <path d="M53 3a35 35 0 1 0 26 56A31 31 0 0 1 53 3Z" />
        <path d="M-27 77 8 35l26 28 16-15 30 32Z" />
      </g>
    </g>
    <g v-if="kind === 'rush'">
      <g transform="translate(98 35) rotate(-12)">
        <path
          d="M0 1v66M-3 6Q19 3 27 14T54 18L42 24l6 9Q28 36 18 26T-3 25Z"
          stroke="currentColor"
          fill="currentColor"
        />
      </g>
      <g transform="translate(52 58) rotate(-15) scale(.76)">
        <path
          d="M0 1v66M-3 6Q19 3 27 14T54 18L42 24l6 9Q28 36 18 26T-3 25Z"
          stroke="currentColor"
          fill="currentColor"
        />
      </g>
    </g>
    <g v-if="kind === 'link'">
      <g fill="none" stroke="currentColor">
        <path d="M10 109 Q91 12 200 106M12 97Q91 0 200 94" stroke-width="3" />
        <path
          d="M24 78v18m20-36v18m20-29v18m20-34v28m20-30v28m20-24v28m20-17v19m20-11v22"
          stroke-width="2"
        />
      </g>
    </g>
    <g v-if="kind === 'wall'">
      <path
        fill="currentColor"
        d="M33 98V63h9v7h8v-7h9v7h8v-7h9v7h8v-7h9V48h-9l19-9 11-13 11 13 19 9h-9v20h12v-6h9v8h10v-6h10v6h10v28ZM102 50h5v10h-5zm10 0h5v10h-5zm10 0h5v10h-5Z"
      />
    </g>
    <path fill="currentColor" opacity=".6" d="M8 99 60 82 99 92 164 66 197 77V100Z" /></svg
  ><svg
    width="64"
    height="64"
    viewBox="0 0 76 76"
    fill="none"
    stroke="currentColor"
    aria-hidden="true"
    class="crest"
  >
    <circle cx="38" cy="38" r="36" stroke-width=".9" />
    <circle cx="38" cy="38" r="33" stroke-dasharray="1 3" opacity=".75" />
    <path
      :d="detail[kind]"
      v-if="detail[kind]"
      transform="translate(9 9) scale(.91)"
      stroke-width="2.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path transform="translate(14 14) scale(2)" :d="paths[kind]" v-else stroke-width="1.6" />
  </svg>
  <div>
    <h3>{{ title }}</h3>
    <span>{{ subtitle }}</span>
  </div>
</template>
