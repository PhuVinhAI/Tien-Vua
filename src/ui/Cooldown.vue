<script setup lang="ts">
import Pips from './Pips.vue'
const steps = [
  'Khai L2. Đánh dấu đã dùng.',
  'Chỉ đèn thứ ba bật. L2 vẫn chưa hồi.',
  'Đèn thứ hai vừa tắt.',
  'Đèn thứ hai bật lại. Có thể khai L2 nếu còn đúng điều kiện.',
]
const values = [3, 2, 3, 1, 2]
</script>
<template>
  <div class="hint">
    <b>L2 tốn 1 Lực</b>
    <p v-for="(text, i) in steps" :key="i" class="row">
      <Pips :value="values[i + 1]" />
      <b>{{ values[i] }} → {{ values[i + 1] }}</b>
      {{ text }}
    </p>
  </div>
</template>
