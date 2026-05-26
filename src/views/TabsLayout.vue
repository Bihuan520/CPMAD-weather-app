<template>
  <ion-tabs>
    <ion-router-outlet />
    <ion-tab-bar slot="bottom">
      <ion-tab-button tab="dashboard" href="/tabs/dashboard">
        <ion-icon name="home"></ion-icon>
        <ion-label>首頁</ion-label>
      </ion-tab-button>
      <ion-tab-button tab="forecast" href="/tabs/forecast">
        <ion-icon name="cloud"></ion-icon>
        <ion-label>預報</ion-label>
      </ion-tab-button>
      <ion-tab-button tab="info" href="/tabs/ifo">
        <ion-icon name="list"></ion-icon>
        <ion-label>資訊</ion-label>
      </ion-tab-button>
      <ion-tab-button tab="about" href="/tabs/about">
        <ion-icon name="information-circle"></ion-icon>
        <ion-label>關於</ion-label>
      </ion-tab-button>
    </ion-tab-bar>
  </ion-tabs>
</template>

<script setup lang="ts">
import { IonIcon, IonLabel, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs } from '@ionic/vue'
</script>

<style scoped>
.ion-tab-bar {
  --background: rgba(4, 10, 20, 0.6);
}
</style>