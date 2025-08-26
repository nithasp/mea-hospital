import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatMenuModule } from "@angular/material/menu";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { ActiveStatusToggleControlComponent } from "@shared/components/wrapper/active-status-toggle-control/active-status-toggle-control.component";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { CorpPatientBillingCodeHttpService } from "@shared/services/local-services/http/corp-patient-billing-code-http.service";
import { CorpPatientBillingCodeWrapperService } from "@shared/services/local-services/wrapper/corp-patient-billing-code-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";

import { IsEmptyPipe } from "../../../../shared/pipes/is-empty.pipe";
import { DrawerComponent } from "../../../../ui/drawer/drawer.component";

import { PatientBillingCreateComponent } from "./patient-billing-create/patient-billing-create.component";
import { PatientBillingListComponent } from "./patient-billing-list/patient-billing-list.component";
import { PatientBillingViewComponent } from "./patient-billing-view/patient-billing-view.component";
import { PatientBillingViewBasicComponent } from "./patient-billing-view/patient-billing-view-basic/patient-billing-view-basic.component";
import { PatientBillingViewPriceComponent } from "./patient-billing-view/patient-billing-view-price/patient-billing-view-price.component";
import { PatientBillingCodeRoutingModule } from "./patient-billing-code-routing.module";

@NgModule({
	providers: [CorpPatientBillingCodeWrapperService, CorpPatientBillingCodeHttpService],
	declarations: [
		PatientBillingViewComponent,
		PatientBillingCreateComponent,
		PatientBillingListComponent,
		PatientBillingViewBasicComponent,
		PatientBillingViewPriceComponent
	],
	imports: [
		CommonModule,
		TranslocoModule,
		PatientBillingCodeRoutingModule,
		BreadcrumbV2Component,
		MatMenuModule,
		ErrorHandlerComponent,
		PageFiltersComponent,
		BlockInfoComponent,
		CardComponent,
		InputSlideToggleComponent,
		ButtonComponent,
		GenericTableModule,
		IconComponent,
		ChipStatusComponent,
		PageLayoutsModule,
		HeaderModule,
		PageModule,
		LoaderContentComponent,
		InputTextComponent,
		ActiveStatusToggleControlComponent,
		SelectComponent,
		InputTextareaComponent,
		UpdateAtInfoV2Component,
		DrawerComponent,
		IsEmptyPipe,
		ReactiveFormsModule
	]
})
export class PatientBillingCodeModule {}
