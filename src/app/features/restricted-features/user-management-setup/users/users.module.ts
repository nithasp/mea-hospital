import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { MatTooltipModule } from "@angular/material/tooltip";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { TranslocoModule } from "@jsverse/transloco";
import { StaffAssignTableComponent } from "@shared/components/feature/staff-management/assign/staff-assign-block/staff-assign-table/staff-assign-table.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FileUploadComponent } from "@shared/components/wrapper/file-upload/file-upload.component";
import { FormActionWrapperComponent } from "@shared/components/wrapper/form-action-wrapper/form-action-wrapper.component";
import { InstitutionTypeWrapperComponent } from "@shared/components/wrapper/institution-type-wrapper/institution-type-wrapper.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { StatusSelectorComponent } from "@shared/components/wrapper/status-selector/status-selector.component";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { AppUserHttpService } from "@shared/services/local-services/http/app-user-http.service";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { OperationalAreaHttpService } from "@shared/services/local-services/http/operational-area-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { TeamHttpService } from "@shared/services/local-services/http/team-http.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { AppUserWrapperService } from "@shared/services/local-services/wrapper/app-user-wrapper.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { OperationalAreaAccessWrapperService } from "@shared/services/local-services/wrapper/operational-area-access-wrapper.service";
import { ProgressStatusWrapperService } from "@shared/services/local-services/wrapper/progress-status-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { TeamWrapperService } from "@shared/services/local-services/wrapper/team-wrapper.service";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PasswordStrengthCheckComponent } from "@ui/password-strength-check/password-strength-check.component";
import { StepperComponent } from "@ui/stepper/stepper.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { UserDetailsComponent } from "./user-details/user-details.component";
import { UserLoginFormComponent } from "./user-details/user-login-form/user-login-form.component";
import { UserLoginModalComponent } from "./user-details/user-login-modal/user-login-modal.component";
import { UserTeamsFormComponent } from "./user-details/user-teams-form/user-teams-form.component";
import { UserTeamsModalComponent } from "./user-details/user-teams-modal/user-teams-modal.component";
import { UserOperationalAreaAccessComponent } from "./user-operational-area-access/user-operational-area-access.component";
import { UserOperationalAreaAccessBlockComponent } from "./user-operational-area-access/user-operational-area-access-block/user-operational-area-access-block.component";
import { UserOperationalAreaAccessDialogComponent } from "./user-operational-area-access/user-operational-area-access-dialog/user-operational-area-access-dialog.component";
import { UsersListComponent } from "./users-list.component";
import { UsersRoutingModule } from "./users-routing.module";
import { UserOperationalAreaAccessViewComponent } from './user-operational-area-access/user-operational-area-access-block/user-operational-area-access-view/user-operational-area-access-view.component';
import { AccordionModule } from "@ui/accordion/accordion.module";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { DepartmentHttpService } from "@shared/services/local-services/http/department-http.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";

@NgModule({
	declarations: [
		UsersListComponent,
		UserLoginModalComponent,
		UserTeamsModalComponent,
		UserLoginFormComponent,
		UserOperationalAreaAccessComponent,
		UserDetailsComponent,
		UserTeamsFormComponent,
		UserOperationalAreaAccessBlockComponent,
		UserOperationalAreaAccessDialogComponent,
    UserOperationalAreaAccessViewComponent
	],
	providers: [
		HospitalWrapperService,
		HospitalHttpService,
		HospitalClinicStateService,
		ClinicWrapperService,
		ClinicHttpService,
		CompanyWrapperService,
		CompanyHttpService,
		StaffWrapperService,
		StaffHttpService,
		ProgressStatusWrapperService,
		TeamWrapperService,
		TeamHttpService,
		OperationalAreaAccessWrapperService,
		OperationalAreaHttpService,
		AppUserWrapperService,
		AppUserHttpService,
		DepartmentHttpService,
		DepartmentWrapperService
	],
	imports: [
		CommonModule,
		UsersRoutingModule,
		PageLayoutsModule,
		HeaderModule,
		MatTooltipModule,
		ButtonComponent,
		IconComponent,
		TranslocoModule,
		PageModule,
		PageFiltersComponent,
		ErrorHandlerComponent,
		CardComponent,
		GenericTableModule,
		ChipStatusComponent,
		ChipSetComponent,
		BlockInfoComponent,
		BlockInfoDetailComponent,
		LoaderContentComponent,
		TextInfoComponent,
		IsEmptyPipe,
		SelectComponent,
		InputRadioComponent,
		InputDateComponent,
		ReactiveFormsModule,
		InputTextComponent,
		MatDialogModule,
		BreadcrumbComponent,
		SubHeaderComponent,
		ModalComponent,
		StepperComponent,
		TextTitleComponent,
		InputCheckboxComponent,
		TextBadgeComponent,
		MatMenuModule,
		PasswordStrengthCheckComponent,
		TabLinksModule,
		AvatarComponent,
		CommonDatePipe,
		StatusSelectorComponent,
		StaffAssignTableComponent,
		InstitutionTypeWrapperComponent,
		FileUploadComponent,
		FormActionWrapperComponent,
		CardInnerComponent,
		ProgressStatusWrapperComponent,
		DialogComponent,
		InputTextareaComponent,
		PersonComponent,
		AccordionModule,
		BlockEmptyComponent
	]
})
export class UsersModule {}
