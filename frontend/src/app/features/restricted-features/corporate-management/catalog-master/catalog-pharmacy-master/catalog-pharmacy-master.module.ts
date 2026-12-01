import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { TranslocoModule } from "@jsverse/transloco";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { CascadeSelectComponent } from "@ui/controls/cascade-select/cascade-select.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";

import { BasicInfoFormComponent } from "../shared/basic-info-form/basic-info-form.component";
import { CategoryTableFormComponent } from "../shared/category-table-form/category-table-form.component";
import { UnitTableFormComponent } from "../shared/unit-table-form/unit-table-form.component";

import { DosageFormComponent } from "./dosage-form/dosage-form.component";
import { DrugFamilyComponent } from "./drug-family/drug-family.component";
import { DrugSeverityComponent } from "./drug-severity/drug-severity.component";
import { DrugTypeComponent } from "./drug-type/drug-type.component";
import { PrescriptionCodeComponent } from "./prescription-code/prescription-code.component";
import { FrequencyComponent } from "./prescription-value/frequency/frequency.component";
import { IntakeComponent } from "./prescription-value/intake/intake.component";
import { PrescriptionValueComponent } from "./prescription-value/prescription-value.component";
import { RouteComponent } from "./prescription-value/route/route.component";
import { AlertConditionComponent } from "./strength-dispensing-unit/alert-condition/alert-condition.component";
import { IndividualAlertComponent } from "./strength-dispensing-unit/alert-condition/individual-alert/individual-alert.component";
import { StrengthDispensingUnitComponent } from "./strength-dispensing-unit/strength-dispensing-unit.component";
import { CatalogPharmacyMasterComponent } from "./catalog-pharmacy-master.component";
import { CatalogPharmacyMasterRoutingModule } from "./catalog-pharmacy-master-routing.module";
import { IpdStandardTimeComponent } from "./prescription-value/frequency/ipd-standard-time/ipd-standard-time.component";

@NgModule({
	declarations: [
		CatalogPharmacyMasterComponent,
		StrengthDispensingUnitComponent,
		DosageFormComponent,
		DrugFamilyComponent,
		DrugTypeComponent,
		PrescriptionCodeComponent,
		DrugSeverityComponent,
		PrescriptionValueComponent,
		FrequencyComponent,
		IntakeComponent,
		RouteComponent,
		AlertConditionComponent,
		IndividualAlertComponent
	],
	imports: [
		CommonModule,
		CatalogPharmacyMasterRoutingModule,
		CategoryTableFormComponent,
		TranslocoModule,
		ReactiveFormsModule,
		BasicInfoFormComponent,
		CardComponent,
		GenericTableModule,
		ButtonComponent,
		IconComponent,
		BreadcrumbV2Component,
		InputTextComponent,
		TabComponent,
		LoaderContentComponent,
		InputSlideToggleComponent,
		UnitTableFormComponent,
		TabLinksModule,
		CardInnerComponent,
		InputRadioComponent,
		SelectComponent,
		PopoverModule,
		CascadeSelectComponent,
		ChipSetComponent,
		PageFiltersComponent,
    IpdStandardTimeComponent
	]
})
export class CatalogPharmacyMasterModule {}
