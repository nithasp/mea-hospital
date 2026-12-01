import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";

import { InPatientRoomComponent } from "./in-patient-room.component";
import { WardSetupHttpService } from "@shared/services/local-services/http/ward-setup-item-http.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { InPatientRoomRoutingModule } from "./in-patient-room-routing.module";
import { TranslocoModule } from "@jsverse/transloco";
import { HeaderModule } from "@layout/header/header.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { PageModule } from "@layout/page/page.module";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { InPatientRoomListComponent } from "./in-patient-room-list/in-patient-room-list.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { IconComponent } from "@ui/icon/icon.component";
import { ButtonComponent } from "@ui/button/button.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { MatMenuModule } from "@angular/material/menu";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { AddInPatientRoomComponent } from "./add-in-patient-room/add-in-patient-room.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { ReactiveFormsModule } from "@angular/forms";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { RoomFilterComboHelper } from "./in-patient-room-list/room-list-filter-combo.helper";

@NgModule({
	declarations: [InPatientRoomComponent, InPatientRoomListComponent, AddInPatientRoomComponent],
	imports: [
		CommonModule,
		ReactiveFormsModule,
		InPatientRoomRoutingModule,
		TranslocoModule,
		PageLayoutsModule,
		BreadcrumbV2Component,
		ErrorHandlerComponent,
		CardComponent,
		HeaderModule,
		PageModule,
		PageFiltersCompactComponent,
		InputSlideToggleComponent,
		IconComponent,
		ButtonComponent,
		GenericTableModule,
		ChipSetComponent,
		ChipStatusComponent,
		ButtonComponent,
		MatMenuModule,
		DialogComponent,
		SelectComponent,
		InputTextComponent,
    LoaderContentComponent,
    PageFiltersComponent,
	FiltersComboComponent
	],
	providers: [
		WardSetupWrapperService,
		WardSetupHttpService,
		OpdWrapperService,
		OpdHttpService,
		StaffWrapperService,
		StaffHttpService,
    HospitalWrapperService,
    HospitalHttpService,
    HospitalClinicStateService,
	RoomFilterComboHelper
	]
})
export class InPatientRoomModule {}
