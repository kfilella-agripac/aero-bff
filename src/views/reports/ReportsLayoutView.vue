<template>
  <div class="reports-module">
    <!-- Tab Navigation -->
    <TabView>
      <TabPanel v-if="false" value="0" header="Dashboard">
        <ReportsDashboard />
      </TabPanel>
      <TabPanel v-if="false" value="1" header="Aeronaves">
        <AircraftReports />
      </TabPanel>
      <TabPanel v-if="false" value="2" header="Pilotos">
        <PilotReports />
      </TabPanel>
      <TabPanel v-if="false" value="3" header="Operaciones">
        <OperationsReports />
      </TabPanel>
      <TabPanel value="4" header="Planificación">
        <PlanningReport />
      </TabPanel>
      <TabPanel value="5" header="Cumplimiento Pistas">
        <PistaPlanningReport />
      </TabPanel>
      <TabPanel v-if="auth.isAdmin || auth.isJefePlataforma" value="6" header="Anomalías de consumo">
        <FuelAnomaliesReport />
      </TabPanel>
      <TabPanel value="7" header="Saltos Tacómetro">
        <TachometerJumpsReport />
      </TabPanel>
      <TabPanel value="8" header="Actividad fitosanitaria">
        <FitosanitarioActivityReport />
      </TabPanel>
    </TabView>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import TabView from 'primevue/tabview'
import TabPanel from 'primevue/tabpanel'
import ReportsDashboard from './ReportsDashboardView.vue'
import AircraftReports from './AircraftReportsView.vue'
import PilotReports from './PilotReportsView.vue'
import OperationsReports from './OperationsReportsView.vue'
import PlanningReport from './PlanningReportView.vue'
import PistaPlanningReport from './PistaPlanningReport.vue'
import TachometerJumpsReport from './TachometerJumpsReport.vue'
import FuelAnomaliesReport from './FuelAnomaliesReportView.vue'
import FitosanitarioActivityReport from './FitosanitarioActivityReportView.vue'
const auth = useAuthStore()
</script>

<style scoped>
.reports-module {
  padding: 1.5rem;
  background-color: #f8fafc;
  min-height: 100%;
}
</style>
