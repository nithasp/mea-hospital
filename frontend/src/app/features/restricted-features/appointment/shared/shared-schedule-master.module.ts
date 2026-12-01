/* eslint-disable prettier/prettier */
import { DragDropModule } from "@angular/cdk/drag-drop";
import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatCardModule } from "@angular/material/card";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatMenuModule } from "@angular/material/menu";
import { MatSelectModule } from "@angular/material/select";
import { MatTooltipModule } from "@angular/material/tooltip";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { ProfileHeaderComponent } from "@layout/profile-header/profile-header.component";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";

import { FilterCheckboxComponent } from "./filter-checkbox/filter-checkbox.component";
import { FilterDropdownComponent } from "./filter-dropdown/filter-dropdown.component";
import { HeaderEquipmentScheduleComponent } from "./header-equipment-schedule/header-equipment-schedule.component";
import { HeaderStaffScheduleComponent } from "./header-staff-schedule/header-staff-schedule.component";
import { HeaderStationScheduleComponent } from "./header-station-schedule/header-station-schedule.component";
import { AllViewComponent } from "./schedule-views/all-view/all-view.component";
import { DayViewComponent } from "./schedule-views/day-view/day-view.component";
import { MonthViewComponent } from "./schedule-views/month-view/month-view.component";
import { WeekViewComponent } from "./schedule-views/week-view/week-view.component";
import { StatusBoxComponent } from "./status-box/status-box.component";
import { StatusCardComponent } from "./status-card/status-card.component";
import { TableDynamicColumnsComponent } from "./table-dynamic-columns/table-dynamic-columns.component";
import { TableSortingColumnComponent } from "./table-sorting-column/table-sorting-column.component";

@NgModule({
	declarations: [
		HeaderStaffScheduleComponent,
		HeaderStationScheduleComponent,
		HeaderEquipmentScheduleComponent,
		DayViewComponent,
		WeekViewComponent,
		MonthViewComponent,
		AllViewComponent,
		TableDynamicColumnsComponent,
		StatusCardComponent,
		StatusBoxComponent,
		TableSortingColumnComponent,
		FilterCheckboxComponent,
		FilterDropdownComponent
	],
	imports: [
		CommonModule,
		MatTooltipModule,
		BreadcrumbComponent,
		HeaderModule,
		PageLayoutsModule,
		LoaderContentComponent,
		SubHeaderComponent,
		PageModule,
		CardComponent,
		ButtonComponent,
		TextBadgeComponent,
		ChipSetComponent,
		IconComponent,
		AvatarComponent,
		ProfileHeaderComponent,
		BlockInfoComponent,
		ChipStatusComponent,
		TabLinksModule,
		MatMenuModule,
		FormsModule,
		ReactiveFormsModule,
		MatFormFieldModule,
		MatSelectModule,
		MatInputModule,
		MatCardModule,
		MatIconModule,
		DragDropModule,
		MatCheckboxModule,
		InputCheckboxComponent
	],
	exports: [
		BreadcrumbComponent,
		HeaderModule,
		PageLayoutsModule,
		MatTooltipModule,
		LoaderContentComponent,
		SubHeaderComponent,
		PageModule,
		CardComponent,
		ButtonComponent,
		TextBadgeComponent,
		ChipSetComponent,
		IconComponent,
		AvatarComponent,
		ProfileHeaderComponent,
		BlockInfoComponent,
		ChipStatusComponent,
		HeaderStaffScheduleComponent,
		HeaderStationScheduleComponent,
		HeaderEquipmentScheduleComponent,
		TabLinksModule,
		MatMenuModule,
		FormsModule,
		ReactiveFormsModule,
		MatFormFieldModule,
		MatSelectModule,
		MatInputModule,
		DayViewComponent,
		WeekViewComponent,
		MonthViewComponent,
		AllViewComponent,
		MatCardModule,
		TableDynamicColumnsComponent,
		StatusCardComponent,
		StatusBoxComponent,
		MatIconModule,
		TableSortingColumnComponent,
		DragDropModule,
		MatCheckboxModule,
		InputCheckboxComponent,
		FilterCheckboxComponent,
		FilterDropdownComponent
	]
})
export class SharedScheduleMasterModule {}
