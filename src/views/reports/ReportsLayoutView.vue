<template>
  <div class="reports-module">
    <!-- Tab Navigation -->
    <TabView>
      <TabPanel header="Dashboard">
        <ReportsDashboard />
      </TabPanel>
      <TabPanel header="Aeronaves">
        <AircraftReports />
      </TabPanel>
      <TabPanel header="Pilotos">
        <PilotReports />
      </TabPanel>
      <TabPanel header="Operaciones">
        <OperationsReports />
      </TabPanel>
      <TabPanel header="Planificación">
        <PlanningReport />
      </TabPanel>
      <TabPanel header="Cumplimiento Pistas">
        <PistaPlanningReport />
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
</script>

<style scoped>
.reports-module {
  padding: 1.5rem;
  background-color: #f8fafc;
  min-height: 100%;
}
</style>
