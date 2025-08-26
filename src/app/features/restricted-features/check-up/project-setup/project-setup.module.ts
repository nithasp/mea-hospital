import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatSelectModule } from "@angular/material/select";
import { MatTableModule } from "@angular/material/table";
import { TranslocoModule } from "@jsverse/transloco";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { CheckUpPatientListHttpService } from "@shared/services/local-services/http/check-up-patient-list-http.service";
import { CheckupProjectSetupHttpService } from "@shared/services/local-services/http/checkup-project-setup-http.service";
import { CorpMedicalPackageItemHttpService } from "@shared/services/local-services/http/corp-medical-package-catalog-http.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { CheckUpPatientListWrapperService } from "@shared/services/local-services/wrapper/check-up-patient-list-wrapper.service";
import { CheckupProjectSetupWrapperService } from "@shared/services/local-services/wrapper/checkup-project-setup-wrapper.service";
import { CorpMedicalPackageItemWrapperService } from "@shared/services/local-services/wrapper/corp-medical-package-catalog-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRangeSliderComponent } from "@ui/controls/input-range-slider/input-range-slider.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { TranslateDataPipe } from "../../../../shared/pipes/translate-data.pipe";
import { FlagComponent } from "../../../../ui/flag/flag.component";
import { TabComponent } from "../../../../ui/tabs/tab/tab.component";
import { PatientListHelper } from "../patient-list/patient-list.helper";

import { AddEmployeeComponent } from "./medical-package-employee/add-employee/add-employee.component";
import { ListEmployeeComponent } from "./medical-package-employee/list-employee/list-employee.component";
import { MedicalPackageEmployeeComponent } from "./medical-package-employee/medical-package-employee.component";
import { ProjectCreateComponent } from "./project-create/project-create.component";
import { ProjectDetailsComponent } from "./project-create/project-details/project-details.component";
import { StatisticResultComponent } from "./project-create/project-details/statistic-result/statistic-result.component";
import { ProjectInfoComponent } from "./project-create/project-info/project-info.component";
import { ProjectMedicalPackageComponent } from "./project-create/project-medical-package/project-medical-package.component";
import { ProjectListComponent } from "./project-list/project-list.component";
import { ProjectSetupComponent } from "./project-setup/project-setup.component";
import { ProjectSetupRoutingModule } from "./project-setup-routing.module";

@NgModule({
	declarations: [
		ProjectSetupComponent,
		ProjectListComponent,
		ProjectCreateComponent,
		ProjectInfoComponent,
		ProjectMedicalPackageComponent,
		ProjectDetailsComponent,
		MedicalPackageEmployeeComponent,
		AddEmployeeComponent,
		ListEmployeeComponent,
		StatisticResultComponent
	],
	imports: [
		CommonModule,
		ProjectSetupRoutingModule,
		TranslocoModule,
		PageLayoutsModule,
		HeaderModule,
		BreadcrumbV2Component,
		PageModule,
		ButtonComponent,
		IconComponent,
		BlockInfoComponent,
		PageFiltersComponent,
		LoaderContentComponent,
		InputCheckboxComponent,
		InputDateComponent,
		InputRangeSliderComponent,
		BlockEmptyComponent,
		TextInfoComponent,
		CardComponent,
		IsEmptyPipe,
		InputTextComponent,
		InputDateComponent,
		SelectComponent,
		GenericTableModule,
		TabComponent,
		MatTableModule,
		TranslateDataPipe,
		MatSelectModule,
		FlagComponent
	],
	providers: [
		CorpMedicalPackageItemWrapperService,
		CorpMedicalPackageItemHttpService,
		CheckupProjectSetupWrapperService,
		CheckupProjectSetupHttpService,
		PatientListHelper,
		CheckUpPatientListWrapperService,
		CheckUpPatientListHttpService,
		OpdWrapperService,
		OpdHttpService,
		StaffWrapperService,
		StaffHttpService
	]
})
export class ProjectSetupModule {}
