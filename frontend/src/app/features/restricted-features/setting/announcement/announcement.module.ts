import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { DepartmentHttpService } from "@shared/services/local-services/http/department-http.service";
import { GeneralAdminHttpService } from "@shared/services/local-services/http/general-admin-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { RoleHttpService } from "@shared/services/local-services/http/role-http.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { GeneralAdminWrapperService } from "@shared/services/local-services/wrapper/general-admin-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { RoleWrapperService } from "@shared/services/local-services/wrapper/role-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";

import { EntityUpdatedAtInfoComponent } from "@shared/components/wrapper/entity-updated-at-info/entity-updated-at-info.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";

import { AnnouncementDialogComponent } from "./announcement-dialog/announcement-dialog.component";
import { AnnouncementComponent } from "./announcement.component";
import { AnnouncementRoutingModule } from "./announcement-routing.module";
import { AnnouncementPopupDialogComponent } from "@shared/components/feature/announcement-block/announcement-pop-up-dialog/announcement-pop-up-dialog.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";

@NgModule({
	declarations: [AnnouncementComponent, AnnouncementDialogComponent],
	providers: [
		GeneralAdminWrapperService,
		GeneralAdminHttpService,
		HospitalWrapperService,
		HospitalHttpService,
		HospitalClinicStateService,
		DepartmentWrapperService,
		DepartmentHttpService,
		ClinicHttpService,
		RoleWrapperService,
		RoleHttpService,
		CompanyWrapperService,
		CompanyHttpService
	],
	imports: [
		CommonModule,
		AnnouncementRoutingModule,
		PageLayoutsModule,
		PageModule,
		HeaderModule,
		BreadcrumbComponent,
		CardComponent,
		PageFiltersCompactComponent,
		ButtonComponent,
		IconComponent,
		TranslocoModule,
		GenericTableModule,
		ChipSetComponent,
		DialogComponent,
		InputTextComponent,
		InputTextareaComponent,
		SelectComponent,
		InputCheckboxComponent,
		InputRadioComponent,
		InputDateComponent,
		EntityUpdatedAtInfoComponent,
		AnnouncementPopupDialogComponent,
		BlockInfoComponent,
		ErrorHandlerComponent
	]
})
export class AnnouncementModule {}
