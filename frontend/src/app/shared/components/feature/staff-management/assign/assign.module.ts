import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { RouterLink } from "@angular/router";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { DepartmentSpecialityBlockModule } from "@shared/components/feature/department-speciality-block/department-speciality-block.module";
import { StaffAssignFormModalComponent } from "@shared/components/feature/staff-management/assign/staff-assign-block/staff-assign-form-modal/staff-assign-form-modal.component";
import { StaffAssignInfoFormComponent } from "@shared/components/feature/staff-management/assign/staff-assign-block/staff-assign-info-form/staff-assign-info-form.component";
import { StaffAssignTableComponent } from "@shared/components/feature/staff-management/assign/staff-assign-block/staff-assign-table/staff-assign-table.component";
import { StaffWrapperComponent } from "@shared/components/feature/staff-management/staff-wrapper/staff-wrapper.component";
import { EntityUpdatedAtInfoComponent } from "@shared/components/wrapper/entity-updated-at-info/entity-updated-at-info.component";
import { FormActionWrapperComponent } from "@shared/components/wrapper/form-action-wrapper/form-action-wrapper.component";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { DepartmentHttpService } from "@shared/services/local-services/http/department-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { StepperComponent } from "@ui/stepper/stepper.component";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { TableRowsComponent } from "@ui/tables/table-rows/table-rows.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { StaffAssignBlockComponent } from "./staff-assign-block/staff-assign-block.component";
import { StaffAssignInfoComponent } from "./staff-assign-info/staff-assign-info.component";
import { StaffAssignViewComponent } from "./staff-assign-view/staff-assign-view.component";

@NgModule({
	declarations: [
		StaffAssignInfoComponent,
		StaffAssignViewComponent,
		StaffAssignInfoFormComponent,
		StaffAssignBlockComponent,
		StaffAssignFormModalComponent
	],
	imports: [
		ReactiveFormsModule,
		IconComponent,
		CommonModule,
		ButtonComponent,
		FormsModule,
		TranslocoModule,
		CardComponent,
		HeaderModule,
		LoaderContentComponent,
		PageLayoutsModule,
		PageModule,
		RouterLink,
		StepperComponent,
		BlockInfoComponent,
		TabLinksModule,
		MatDialogModule,
		TextInfoComponent,
		ChipSetComponent,
		BlockInfoDetailComponent,
		TextTitleComponent,
		InputTextComponent,
		TableBaseComponent,
		TableRowsComponent,
		MatMenuModule,
		InputRadioComponent,
		InputDateComponent,
		InputTextareaComponent,
		IsEmptyPipe,
		ProgressStatusWrapperComponent,
		DepartmentSpecialityBlockModule,
		CommonDatePipe,
		ModalComponent,
		EntityUpdatedAtInfoComponent,
		BreadcrumbComponent,
		FormActionWrapperComponent,
		SelectComponent,
		StaffAssignTableComponent,
		StaffWrapperComponent
	],
	providers: [
		DepartmentWrapperService,
		HospitalWrapperService,
		ClinicWrapperService,
		HospitalClinicStateService,
		HospitalHttpService,
		ClinicHttpService,
		DepartmentHttpService
	]
})
export class AssignModule {}
