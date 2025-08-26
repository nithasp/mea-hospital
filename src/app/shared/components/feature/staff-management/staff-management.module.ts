import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { TranslocoModule } from "@jsverse/transloco";
import { AssignModule } from "@shared/components/feature/staff-management/assign/assign.module";
import { StaffBasicInfoModule } from "@shared/components/feature/staff-management/basic-info/staff-basic-info.module";
import { IdentificationsModule } from "@shared/components/feature/staff-management/identifications/identifications.module";
import { QualificationsModule } from "@shared/components/feature/staff-management/qualifications/qualifications.module";
import { StaffManagementListComponent } from "@shared/components/feature/staff-management/staff-management-list.component";
import { AgeInfoComponent } from "@shared/components/wrapper/age-info/age-info.component";
import { BulkImportComponent } from "@shared/components/wrapper/bulk-import/bulk-import.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";

@NgModule({
	declarations: [StaffManagementListComponent],
	imports: [
		CommonModule,
		TranslocoModule,
		PageLayoutsModule,
		HeaderModule,
		IsEmptyPipe,
		ButtonComponent,
		IconComponent,
		PageModule,
		PageFiltersComponent,
		ErrorHandlerComponent,
		CardComponent,
		CommonDatePipe,
		AssignModule,
		StaffBasicInfoModule,
		QualificationsModule,
		IdentificationsModule,
		SubHeaderComponent,
		ChipStatusComponent,
		GenericTableModule,
		ChipSetComponent,
		BulkImportComponent,
		BreadcrumbComponent,
		AgeInfoComponent,
		PersonComponent
	],
	providers: [CompanyWrapperService, CompanyHttpService, StaffWrapperService, StaffHttpService]
})
export class StaffManagementModule {}
