import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatDialogModule } from "@angular/material/dialog";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { TranslocoModule } from "@jsverse/transloco";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { StatusSelectorComponent } from "@shared/components/wrapper/status-selector/status-selector.component";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { OperationalAreaHttpService } from "@shared/services/local-services/http/operational-area-http.service";
import { RoleHttpService } from "@shared/services/local-services/http/role-http.service";
import { TeamHttpService } from "@shared/services/local-services/http/team-http.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OperationalAreaAccessWrapperService } from "@shared/services/local-services/wrapper/operational-area-access-wrapper.service";
import { RoleWrapperService } from "@shared/services/local-services/wrapper/role-wrapper.service";
import { TeamWrapperService } from "@shared/services/local-services/wrapper/team-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { RoleAccessMapperComponent } from "./role-info/role-access-mapper/role-access-mapper.component";
import { RoleDetailsComponent } from "./role-info/role-details/role-details.component";
import { RoleInfoComponent } from "./role-info/role-info.component";
import { RolesListComponent } from "./roles-list.component";
import { RolesRoutingModule } from "./roles-routing.module";

@NgModule({
	declarations: [RolesListComponent, RoleDetailsComponent, RoleInfoComponent, RoleAccessMapperComponent],
	imports: [
		CommonModule,
		RolesRoutingModule,
		PageLayoutsModule,
		HeaderModule,
		ButtonComponent,
		IconComponent,
		PageModule,
		ErrorHandlerComponent,
		CardComponent,
		GenericTableModule,
		TranslocoModule,
		InputTextComponent,
		PageFiltersComponent,
		InputTextareaComponent,
		InputDateComponent,
		InputRadioComponent,
		MatDialogModule,
		BlockInfoComponent,
		ChipStatusComponent,
		ModalComponent,
		BreadcrumbComponent,
		SubHeaderComponent,
		PopoverModule,
		TextBadgeComponent,
		IsEmptyPipe,
		InputCheckboxComponent,
		LoaderContentComponent,
		TextInfoComponent,
		SelectComponent,
		ChipSetComponent,
		CommonDatePipe,
		StatusSelectorComponent
	],
	providers: [
		CompanyWrapperService,
		CompanyHttpService,
		RoleHttpService,
		RoleWrapperService,
		OperationalAreaAccessWrapperService,
		OperationalAreaHttpService,
		TeamWrapperService,
		TeamHttpService,
		HospitalHttpService,
		ClinicHttpService
	]
})
export class RolesModule {}
