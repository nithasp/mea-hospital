/* eslint-disable prettier/prettier */
import { CommonModule, DatePipe } from "@angular/common";
import { HttpClientModule } from "@angular/common/http";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { CardComponent } from "@ui/cards/card/card.component";

import { ChipStatusComponent } from "../../../ui/chips/chip-status/chip-status.component";

import { SharedModule } from "./core/shared/shared.module";
import { LabListComponent } from "./lab-list/lab-list.component";
import { MealListComponent } from "./meal-list/meal-list.component";
import { MedicalPackageListComponent } from "./medical-package-list/medical-package-list.component";
import { PharmacyListComponent } from "./pharmacy-list/pharmacy-list.component";
import { RadiologyListComponent } from "./radiology-list/radiology-list.component";
import { ServiceListComponent } from "./service-list/service-list.component";
import { PatientRelationsRoutingModule } from "./patient-relations-routing.module";

@NgModule({
	declarations: [
		RadiologyListComponent,
		LabListComponent,
		ServiceListComponent,
		PharmacyListComponent,
		MedicalPackageListComponent,
		MealListComponent
	],
	providers: [DatePipe],
	imports: [
		CommonModule,
		FormsModule,
		ReactiveFormsModule,
		HttpClientModule,
		PatientRelationsRoutingModule,
		SharedModule,
		PageFiltersComponent,
		ErrorHandlerComponent,
		PageModule,
		CardComponent,
		BreadcrumbComponent,
		HeaderModule,
		PageLayoutsModule,
		ChipStatusComponent
	]
})
export class PatientRelationsModule {}
