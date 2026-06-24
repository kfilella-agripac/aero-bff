<template>
  <div class="reports-module">
    <!-- Tab Navigation -->
    <TabView>
      <TabPanel value="0" header="Dashboard">
        <ReportsDashboard />
      </TabPanel>
      <TabPanel value="1" header="Aeronaves">
        <AircraftReports />
      </TabPanel>
      <TabPanel value="2" header="Pilotos">
        <PilotReports />
      </TabPanel>
      <TabPanel value="3" header="Operaciones">
        <OperationsReports />
      </TabPanel>
      <TabPanel value="4" header="Planificación">
        <PlanningReport />
      </TabPanel>
      <TabPanel value="5" header="Cumplimiento Pistas">
        <PistaPlanningReport />
      </TabPanel>
      <TabPanel value="6" header="Consumo de Combustible">
        <FuelConsumptionReports />
      </TabPanel>
    </TabView>
  </div>
</template>

<script setup lang="ts">
import TabView from 'primevue/tabview'
import TabPanel from 'primevue/tabpanel'
import ReportsDashboard from './ReportsDashboardView.vue'
import AircraftReports from './AircraftReportsView.vue'
import PilotReports from './PilotReportsView.vue'
import OperationsReports from './OperationsReportsView.vue'
import PlanningReport from './PlanningReportView.vue'
import PistaPlanningReport from './PistaPlanningReport.vue'
import FuelConsumptionReports from './FuelConsumptionReportsView.vue'
</script>

<style scoped>
.reports-module {
  padding: 1.5rem;
  background-color: #f8fafc;
  min-height: 100%;
}
</style>
