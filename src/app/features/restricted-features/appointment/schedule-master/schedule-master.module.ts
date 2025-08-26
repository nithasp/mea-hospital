/* eslint-disable prettier/prettier */
import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { HeaderModule } from "@layout/header/header.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";

import { PageModule } from "../../../../layout/page/page.module";
import { PageFiltersCompactComponent } from "../../../../shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { ButtonComponent } from "../../../../ui/button/button.component";
import { IconComponent } from "../../../../ui/icon/icon.component";
import { TabLinksModule } from "../../../../ui/tabs/tab-links/tab-links.module";
import { SharedScheduleMasterModule } from "../shared/shared-schedule-master.module";

import { EquipmentScheduleListsComponent } from "./schedule-lists/equipment-schedule-lists/equipment-schedule-lists.component";
import { ScheduleListsComponent } from "./schedule-lists/schedule-lists.component";
import { StationScheduleListsComponent } from "./schedule-lists/station-schedule-lists/station-schedule-lists.component";
import { EquipmentSchedulePlanComponent } from "./schedule-plan/equipment-schedule-plan/equipment-schedule-plan.component";
import { SchedulePlanComponent } from "./schedule-plan/schedule-plan.component";
import { StaffSchedulePlanComponent } from "./schedule-plan/staff-schedule-plan/staff-schedule-plan.component";
import { StationSchedulePlanComponent } from "./schedule-plan/station-schedule-plan/station-schedule-plan.component";
import { ScheduleMasterComponent } from "./schedule-master.component";
import { ScheduleMasterRoutingModule } from "./schedule-master-routing.module";

@NgModule({
	declarations: [
		ScheduleMasterComponent,
		ScheduleListsComponent,
		SchedulePlanComponent,
		StationScheduleListsComponent,
		EquipmentScheduleListsComponent,
		StaffSchedulePlanComponent,
		StationSchedulePlanComponent,
		EquipmentSchedulePlanComponent
	],
	imports: [
		CommonModule,
		TranslocoModule,
		ScheduleMasterRoutingModule,
		SharedScheduleMasterModule,
		BreadcrumbComponent,
		HeaderModule,
		PageLayoutsModule,
		TabLinksModule,
		PageModule,
		ButtonComponent,
		IconComponent,
		MatMenuModule,
		ErrorHandlerComponent,
		PageFiltersComponent,
		GenericTableModule,
		PageFiltersCompactComponent
	]
})
export class ScheduleMasterModule {}
