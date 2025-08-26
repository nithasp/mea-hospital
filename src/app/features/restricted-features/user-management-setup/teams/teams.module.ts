import { TeamsRoutingModule } from "src/app/features/restricted-features/user-management-setup/teams/teams-routing.module";

import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { TranslocoModule } from "@jsverse/transloco";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { AppUserHttpService } from "@shared/services/local-services/http/app-user-http.service";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { RoleHttpService } from "@shared/services/local-services/http/role-http.service";
import { TeamHttpService } from "@shared/services/local-services/http/team-http.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { AppUserWrapperService } from "@shared/services/local-services/wrapper/app-user-wrapper.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { RoleWrapperService } from "@shared/services/local-services/wrapper/role-wrapper.service";
import { TeamWrapperService } from "@shared/services/local-services/wrapper/team-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderComponent } from "@ui/loaders/loader/loader.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { TeamDetailsComponent } from "./team-info/team-details/team-details.component";
import { TeamInfoComponent } from "./team-info/team-info.component";
import { TeamUsersListComponent } from "./team-info/team-users-list/team-users-list.component";
import { TeamsListComponent } from "./teams-list.component";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { DepartmentHttpService } from "@shared/services/local-services/http/department-http.service";

@NgModule({
	declarations: [TeamsListComponent, TeamInfoComponent, TeamUsersListComponent, TeamDetailsComponent],
	imports: [
		CommonModule,
		TeamsRoutingModule,
		HeaderModule,
		PageLayoutsModule,
		TranslocoModule,
		BreadcrumbComponent,
		ButtonComponent,
		IconComponent,
		PageModule,
		SubHeaderComponent,
		PageFiltersComponent,
		ErrorHandlerComponent,
		CardComponent,
		GenericTableModule,
		BlockInfoComponent,
		SelectComponent,
		InputTextareaComponent,
		InputTextComponent,
		InputRadioComponent,
		IsEmptyPipe,
		TextInfoComponent,
		ChipSetComponent,
		MatProgressSpinnerModule,
		TextBadgeComponent,
		LoaderComponent,
		LoaderContentComponent,
		PersonComponent
	],
	providers: [
		HospitalWrapperService,
		ClinicWrapperService,
		HospitalHttpService,
		HospitalClinicStateService,
		ClinicHttpService,
		TeamWrapperService,
		TeamHttpService,
		RoleWrapperService,
		RoleHttpService,
		AppUserWrapperService,
		AppUserHttpService,
    DepartmentWrapperService,
    DepartmentHttpService
	]
})
export class TeamsModule {}
