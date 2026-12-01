import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatDialogModule } from "@angular/material/dialog";
import { TranslocoModule } from "@jsverse/transloco";
import { MedicalRecordRequestModule } from "@shared/components/feature/request-patient-doc-dialog/medical-record-request.module";
import { SharedHttpService } from "@shared/services/global-services/http/shared-http.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { NutritionItemHttpService } from "@shared/services/local-services/http/corp-nutrition-item-http.service";
import { CorpPharmacyCatalogHttpService } from "@shared/services/local-services/http/corp-pharmacy-catalog-http.service";
import { NutritionMealHttpService } from "@shared/services/local-services/http/nutrition-meal-http.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { ORPatientListHttpService } from "@shared/services/local-services/http/or-patient-list-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { WardSetupHttpService } from "@shared/services/local-services/http/ward-setup-item-http.service";
import { NutritionItemWrapperService } from "@shared/services/local-services/wrapper/corp-nutrition-item-wrapper.service";
import { CorpPharmacyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-catalog-wrapper.servic";
import { NutritionMealWrapperService } from "@shared/services/local-services/wrapper/nutrition-meal-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";

import { HeaderModule } from "../../../../layout/header/header.module";
import { PageModule } from "../../../../layout/page/page.module";
import { PageLayoutsModule } from "../../../../layout/page-layouts/page-layouts.module";
import { FiltersComboComponent } from "../../../../shared/components/wrapper/filters-combo/filters-combo.component";
import { OrRequestStatusComponent } from "../../../../shared/components/wrapper/or-request/or-request-status/or-request-status.component";
import { PageFiltersComponent } from "../../../../shared/components/wrapper/page-filters/page-filters.component";
import { PageFiltersCompactComponent } from "../../../../shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { IsEmptyPipe } from "../../../../shared/pipes/is-empty.pipe";
import { BreadcrumbComponent } from "../../../../ui/breadcrumb/breadcrumb.component";
import { ChipComponent } from "../../../../ui/chips/chip/chip.component";
import { InputDateComponent } from "../../../../ui/controls/input-date/input-date.component";
import { InputSlideToggleComponent } from "../../../../ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextareaComponent } from "../../../../ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "../../../../ui/controls/select/select.component";
import { DialogComponent } from "../../../../ui/dialogs/dialog/dialog.component";
import { FlagComponent } from "../../../../ui/flag/flag.component";
import { PopoverModule } from "../../../../ui/popover/popover.module";
import { GenericTableModule } from "../../../../ui/tables/generic-table/generic-table.module";
import { SharedScheduleMasterModule } from "../../appointment/shared/shared-schedule-master.module";
import { CancelRequestedComponent } from "../cancel-requested/cancel-requested.component";
import { PrepareServeMealComponent } from "../prepare-serve-meal/prepare-serve-meal.component";
import { FilterComboHelper } from "../prepare-serve-meal/prepare-serve-meal-filter-combo.helper";

import { MealPreparationStatusComponent } from "./meal-preparation-status/meal-preparation-status.component";
import { SummaryPrepareServeMealComponent } from "./summary-prepare-serve-meal/summary-prepare-serve-meal.component";
import { FilterSummaryComboHelper } from "./summary-prepare-serve-meal/summary-prepare-serve-meal-filter-combo.helper";
import { PrepareServeMealRoutingModule } from "./prepare-serve-meal-routing.module";
import { AppointmentDiagnosisTemplateComponent } from "../../appointment-v2/appointment-management/scheduled/shared/appointment-diagnosis-template/appointment-diagnosis-template.component";

@NgModule({
	declarations: [PrepareServeMealComponent, CancelRequestedComponent, SummaryPrepareServeMealComponent],
	providers: [
		FilterComboHelper,
		FilterSummaryComboHelper,
		SharedHttpService,
		SharedWrapperService,
		ORPatientListHttpService,
		ORPatientListWrapperService,
		OpdWrapperService,
		OpdHttpService,
		WardSetupHttpService,
		WardSetupWrapperService,
		StaffWrapperService,
		StaffHttpService,
		NutritionMealWrapperService,
		NutritionMealHttpService,
		CorpPharmacyCatalogWrapperService,
		CorpPharmacyCatalogHttpService,
		NutritionItemWrapperService,
		NutritionItemHttpService
	],
	imports: [
    CommonModule,
    PrepareServeMealRoutingModule,
    ButtonComponent,
    IconComponent,
    LoaderContentComponent,
    MatDialogModule,
    BlockInfoComponent,
    CardComponent,
    TranslocoModule,
    PageModule,
    PageLayoutsModule,
    HeaderModule,
    BreadcrumbComponent,
    PageFiltersComponent,
    FiltersComboComponent,
    InputSlideToggleComponent,
    PageFiltersCompactComponent,
    InputDateComponent,
    GenericTableModule,
    OrRequestStatusComponent,
    IsEmptyPipe,
    ChipComponent,
    SharedScheduleMasterModule,
    DialogComponent,
    MedicalRecordRequestModule,
    FlagComponent,
    PopoverModule,
    InputTextareaComponent,
    MealPreparationStatusComponent,
    SelectComponent,
    AppointmentDiagnosisTemplateComponent
]
})
export class PrepareServeMealModule {}
