<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>關於天氣 App</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <p>這是一個直接從中央氣象署 OpenData 取得資料的天氣資訊 App。</p>
      <p>可查看各縣市天氣預報，並把常看的城市儲存在本機關注清單。</p>
      <p>示範技術：Vue 3、Ionic、Router、Pinia 與前端 AJAX。</p>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/vue'
</script>

<style scoped>
</style>