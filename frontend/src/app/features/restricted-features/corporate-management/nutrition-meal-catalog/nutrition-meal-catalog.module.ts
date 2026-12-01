import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatCardModule } from "@angular/material/card";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { InnerSideMenuComponent } from "@shared/components/wrapper/inner-side-menu/inner-side-menu.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { FilterComboHelper } from "./nutrition-item/nutrition-list/nutrition-item-list-filter-combo.helper";
import { NutritionMealCatalogLayoutComponent } from "./nutrition-meal-catalog-layout/nutrition-meal-catalog-layout.component";
import { NutritionViewStatusComponent } from "./nutrition-view-status/nutrition-view-status.component";
import { NutritionMealCatalogRoutingModule } from "./nutrition-meal-catalog-routing.module";
import { IconComponent } from "@ui/icon/icon.component";
import { MedicalRecordManagementWrapperService } from "@shared/services/local-services/wrapper/medical-record-management-wrapper.service";
import { MedicalRecordManagementHttpService } from "@shared/services/local-services/http/medical-record-management-http.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { PatientHttpService } from "@shared/services/local-services/http/patient-http.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { DepartmentHttpService } from "@shared/services/local-services/http/department-http.service";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { NurseStationHttpService } from "@shared/services/local-services/http/nurse-station-http.service";

@NgModule({
	declarations: [NutritionMealCatalogLayoutComponent],
	providers: [
    FilterComboHelper, 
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
    NurseStationHttpService
  ],
	imports: [
		CommonModule,
		NutritionMealCatalogRoutingModule,
		TranslocoModule,
		PageLayoutsModule,
		HeaderModule,
		PageModule,
		TranslocoModule,
		BreadcrumbV2Component,
		InputTextComponent,
		InputChipsComponent,
		SelectComponent,
		InputSlideToggleComponent,
		TextInfoComponent,
		InputTextareaComponent,
		BlockInfoComponent,
		ReactiveFormsModule,
		CardInnerComponent,
		InputRadioComponent,
		InputDateComponent,
		MatCardModule,
		ButtonComponent,
		TabLinksModule,
		InnerSideMenuComponent,
		NutritionViewStatusComponent,
    IconComponent
	]
})
export class NutritionMealCatalogModule {}
