<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-title>關注城市總覽</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <ion-header collapse="condense">
        <ion-toolbar>
          <ion-title size="large">關注城市總覽</ion-title>
        </ion-toolbar>
      </ion-header>

      <div class="page-shell ion-padding">
        <div class="hero">
          <strong>已關注的城市</strong>
          <p>這裡會顯示你在預報頁加入關注的城市。</p>
        </div>

        <div v-if="store.loading" class="empty-state">載入中…</div>

        <div v-else-if="store.items.length === 0" class="empty-state">
          目前沒有關注任何城市，請到預報頁加入城市。
        </div>

        <ion-card v-for="item in store.items" :key="item.id" class="favorite-card">
          <ion-card-header>
            <ion-card-title>{{ item.city }}</ion-card-title>
            <ion-card-subtitle>{{ item.district || '未填行政區' }}</ion-card-subtitle>
          </ion-card-header>
          <ion-card-content>
            <p class="note">{{ item.note || '尚未填寫摘要' }}</p>
            <ion-button fill="outline" color="danger" expand="block" @click="remove(item.id)">
              取消關注
            </ion-button>
          </ion-card-content>
        </ion-card>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
} from '@ionic/vue'
import { useWeatherFavoritesStore } from '@/stores/notes'

const store = useWeatherFavoritesStore()

async function remove(id: string) {
  if (!confirm('確認取消關注？')) return
  await store.remove(id)
}

onMounted(() => {
  store.load()
})
</script>

<style scoped>
.page-shell {
  display: grid;
  gap: 16px;
}

.hero {
  padding: 8px 4px 0;
}

.hero strong {
  display: block;
  font-size: 20px;
  line-height: 26px;
  margin-bottom: 8px;
}

.hero p,
.note {
  color: var(--ion-color-medium);
  margin: 0;
}

.empty-state {
  padding: 16px;
  border: 1px dashed rgba(255, 255, 255, 0.18);
  border-radius: 16px;
  color: var(--ion-color-medium);
}

.favorite-card {
  margin: 0;
}
</style>
