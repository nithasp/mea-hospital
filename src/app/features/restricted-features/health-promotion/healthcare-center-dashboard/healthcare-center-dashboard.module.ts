import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HealthcareCenterDashboardRoutingModule } from './healthcare-center-dashboard-routing.module';
import { WalkChartComponent } from '../core/shared/charts/walk-chart/walk-chart.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { MissionChartComponent } from '../core/shared/charts/mission-chart/mission-chart.component';
import { TextInfoComponent } from '@ui/text/text-info/text-info.component';
import { BlockInfoDetailComponent } from '@ui/blocks/block-info-detail/block-info-detail.component';

@NgModule({
  declarations: [
    DashboardComponent
  ],
  imports: [
    CommonModule,
    HealthcareCenterDashboardRoutingModule,
    WalkChartComponent,
    MissionChartComponent,
    TextInfoComponent,
    BlockInfoDetailComponent
  ]
})
export class HealthcareCenterDashboardModule { }
