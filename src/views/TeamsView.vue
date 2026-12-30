<script setup lang="ts">
import TeamVault from '../features/formation/TeamVault.vue'
import { go, teamRequest, teamReturn, returnToSetup } from '../domain/navigation'
import Icon from '../ui/Icon.vue'
import catalog from '../data/catalog.json' with { type: 'json' }

// Restrict the play shortcut to the built-in pieces with executable skills.
// The local catalogue can additionally contain user-authored reference packs.
const playable = new Set(catalog.flatMap((book) => book.members.map((unit) => unit.id)))
const seed = teamRequest.value
teamRequest.value = undefined
</script>
<template>
  <button class="back-to-setup" v-if="teamReturn" @click="returnToSetup()">
    <Icon name="back" />
    Quay lại {{ teamReturn.label }}
  </button>
  <TeamVault
    manager
    :seed="seed"
    :playable="(id) => playable.has(id)"
    @use="(team) => (teamReturn ? returnToSetup(team) : go('duel', team))"
  />
</template>
