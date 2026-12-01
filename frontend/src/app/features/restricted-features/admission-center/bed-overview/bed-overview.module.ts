import { CdkDrag, CdkDragHandle, CdkDropList } from "@angular/cdk/drag-drop";
import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { ProfileHeaderComponent } from "@layout/profile-header/profile-header.component";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { TranslocoModule } from "@jsverse/transloco";
import { PatientBannerModule } from "@shared/components/feature/patient-banner/patient-banner.module";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { BtnCheckboxFilterComponent } from "@shared/components/wrapper/btn-checkbox-filter/btn-checkbox-filter.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { ExpandMenuDirective } from "@shared/directives/expand-menu.directive";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { AdmitRequestHttpService } from "@shared/services/local-services/http/admit-request-http.service";
import { AppointmentHttpService } from "@shared/services/local-services/http/appointment-http.service";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { DepartmentHttpService } from "@shared/services/local-services/http/department-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { MedicalRecordManagementHttpService } from "@shared/services/local-services/http/medical-record-management-http.service";
import { NoteAlertHttpService } from "@shared/services/local-services/http/note-alert-http.service";
import { NurseStationHttpService } from "@shared/services/local-services/http/nurse-station-http.service";
import { PatientHttpService } from "@shared/services/local-services/http/patient-http.service";
import { WardSetupHttpService } from "@shared/services/local-services/http/ward-setup-item-http.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { AdmitRequestWrapperService } from "@shared/services/local-services/wrapper/admit-request-wrapper.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { MedicalRecordManagementWrapperService } from "@shared/services/local-services/wrapper/medical-record-management-wrapper.service";
import { NoteAlertWrapperService } from "@shared/services/local-services/wrapper/note-alert-wrapper.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { FlagComponent } from "../../../../ui/flag/flag.component";

import { BedListComponent } from "./bed-list/bed-list.component";
import { BedListBannerComponent } from "./bed-list/bed-list-banner/bed-list-banner.component";
import { BedListLayoutComponent } from "./bed-list/bed-list-layout/bed-list-layout.component";
import { BedListSidebarComponent } from "./bed-list/bed-list-sidebar/bed-list-sidebar.component";
import { BedOverviewLayoutComponent } from "./bed-overview-layout/bed-overview-layout.component";
import { BedViewComponent } from "./bed-view/bed-view.component";
import { BedAppointmentAccordionComponent } from "./bed-view/bed-view-layout/bed-appointment-accordion/bed-appointment-accordion.component";
import { BedViewLayoutComponent } from "./bed-view/bed-view-layout/bed-view-layout.component";
import { CurrentBedDetailComponent } from "./bed-view/current-bed-detail/current-bed-detail.component";
import { TransferBedListComponent } from "./bed-view/transfer-bed-list/transfer-bed-list.component";
import { ReleaseBedDialogComponent } from "./release-bed-dialog/release-bed-dialog.component";
import { TransferConfirmComponent } from "./transfer-confirm/transfer-confirm.component";
import { BedOverviewRoutingModule } from "./bed-overview-routing.module";
import { TranslateDataPipe } from "../../../../shared/pipes/translate-data.pipe";

@NgModule({
	declarations: [
		BedOverviewLayoutComponent,
		BedListComponent,
		BedListBannerComponent,
		BedListSidebarComponent,
		BedViewComponent,
		BedListLayoutComponent,
		BedViewLayoutComponent,
		CurrentBedDetailComponent,
		BedAppointmentAccordionComponent,
		TransferBedListComponent,
		TransferConfirmComponent
	],
	providers: [
		MedicalRecordManagementWrapperService,
		MedicalRecordManagementHttpService,
		HospitalWrapperService,
		HospitalHttpService,
		HospitalClinicStateService,
		PatientWrapperService,
		PatientHttpService,
		DepartmentWrapperService,
		DepartmentHttpService,
		ClinicHttpService,
		NurseStationWrapperService,
		NurseStationHttpService,
		WardSetupWrapperService,
		WardSetupHttpService,
		AdmitRequestWrapperService,
		AdmitRequestHttpService,
		NoteAlertWrapperService,
		NoteAlertHttpService,
		AppointmentWrapperService,
		AppointmentHttpService
	],
	imports: [
    CommonModule,
    BedOverviewRoutingModule,
    PageLayoutsModule,
    PageModule,
    HeaderModule,
    BreadcrumbV2Component,
    IconComponent,
    ButtonComponent,
    TranslocoModule,
    ErrorHandlerComponent,
    CardComponent,
    PageFiltersComponent,
    PageFiltersCompactComponent,
    SelectComponent,
    BtnCheckboxFilterComponent,
    ChipStatusComponent,
    SubHeaderComponent,
    ProfileHeaderComponent,
    BlockInfoComponent,
    GenericTableModule,
    ChipSetComponent,
    MatMenuModule,
    CdkDrag,
    CdkDragHandle,
    CdkDropList,
    ExpandMenuDirective,
    IsEmptyPipe,
    PatientBannerModule,
    LoaderContentComponent,
    BlockInfoDetailComponent,
    TextTitleComponent,
    TextInfoComponent,
    ProgressStatusWrapperComponent,
    AccordionModule,
    UpdateAtInfoV2Component,
    DialogComponent,
    ReleaseBedDialogComponent,
    InputTextComponent,
    InputSlideToggleComponent,
    PopoverModule,
    InputTextareaComponent,
    FlagComponent,
    TranslateDataPipe
]
})
export class BedOverviewModule {}
