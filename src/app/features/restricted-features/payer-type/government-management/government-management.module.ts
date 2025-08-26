import { SlideToggleDemoComponent } from "src/app/features/design-system/slide-toggle-demo/slide-toggle-demo.component";

import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { ActiveStatusToggleControlComponent } from "@shared/components/wrapper/active-status-toggle-control/active-status-toggle-control.component";
import { AddressV2FormComponent } from "@shared/components/wrapper/address-form-v2/address-form-v2.component";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { ContactDetailsMultipleComponent } from "@shared/components/wrapper/contact-details-multiple/contact-details-multiple.component";
import { ContactDetailsPopoverComponent } from "@shared/components/wrapper/contact-details-popover/contact-details-popover.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { InnerSideMenuComponent } from "@shared/components/wrapper/inner-side-menu/inner-side-menu.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { GovernmentManagementHttpServices } from "@shared/services/local-services/http/government-management-http.services";
import { IncomeTypeHttpService } from "@shared/services/local-services/http/income-type-http.service";
import { PayerTypeHttpService } from "@shared/services/local-services/http/payer-type-http.service";
import { GovernmentManagementWrapperServices } from "@shared/services/local-services/wrapper/government-management-wrapper.services";
import { IncomeTypeWrapperService } from "@shared/services/local-services/wrapper/income-type-wrapper.service";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { SharedModule } from "../../patient-relations/core/shared/shared.module";

import { BasicInfoFormComponent } from "./government-management-create/basic-info-form/basic-info-form.component";
import { GovernmentManagementCreateComponent } from "./government-management-create/government-management-create.component";
import { GovernmentManagementLayoutComponent } from "./government-management-layout/government-management-layout.component";
import { GovernmentManagementListComponent } from "./government-management-list/government-management-list.component";
import { GovernmentManagementPlanComponent } from "./government-management-plan/government-management-plan.component";
import { GovernmentDuplicateFormPlanComponent } from "./government-management-plan/government-plan-create/government-duplicate-form-plan/government-duplicate-form-plan.component";
import { GovernmentPlanBaseInfoComponent } from "./government-management-plan/government-plan-create/government-plan-base-info/government-plan-base-info.component";
import { GovernmentPlanCreateComponent } from "./government-management-plan/government-plan-create/government-plan-create.component";
import { GovernmentPlanDiscountFactorListComponent } from "./government-management-plan/government-plan-create/government-plan-discount-factor-list/government-plan-discount-factor-list.component";
import { GovernmentPlanViewComponent } from "./government-management-plan/government-plan-view/government-plan-view.component";
import { GovernmentManagementViewComponent } from "./government-management-view/government-management-view.component";
import { InformationViewComponent } from "./government-management-view/information-view/information-view.component";
import { PlanViewComponent } from "./government-management-view/plan-view/plan-view.component";
import { GovernmentManagementRoutingModule } from "./government-management-routing.module";

@NgModule({
	providers: [
		PayerTypeWrapperService,
		PayerTypeHttpService,
		GovernmentManagementHttpServices,
		GovernmentManagementWrapperServices,
		IncomeTypeHttpService,
		IncomeTypeWrapperService
	],
	declarations: [
		GovernmentManagementLayoutComponent,
		GovernmentManagementListComponent,
		GovernmentManagementCreateComponent,
		GovernmentManagementPlanComponent,
		GovernmentPlanViewComponent,
		GovernmentManagementViewComponent,
		InformationViewComponent,
		PlanViewComponent,
		BasicInfoFormComponent,
		GovernmentPlanCreateComponent,
		GovernmentPlanBaseInfoComponent,
		GovernmentPlanDiscountFactorListComponent,
		GovernmentDuplicateFormPlanComponent
	],
	imports: [
		CommonModule,
		GovernmentManagementRoutingModule,
		PageLayoutsModule,
		HeaderModule,
		BreadcrumbV2Component,
		PageModule,
		InnerSideMenuComponent,
		TranslocoModule,
		ErrorHandlerComponent,
		CardComponent,
		PageFiltersComponent,
		InputSlideToggleComponent,
		ButtonComponent,
		IconComponent,
		GenericTableModule,
		ChipStatusComponent,
		MatMenuModule,
		BlockInfoComponent,
		LoaderContentComponent,
		InputTextComponent,
		SelectComponent,
		CardInnerComponent,
		InputTextareaComponent,
		SlideToggleDemoComponent,
		InputChipsComponent,
		ActiveStatusToggleControlComponent,
		ContactDetailsMultipleComponent,
		PopoverModule,
		ContactDetailsPopoverComponent,
		DrawerComponent,
		UpdateAtInfoV2Component,
		IsEmptyPipe,
		AddressV2FormComponent,
		MatDialogModule,
		DialogComponent,
		MatButtonModule,
		InputDateComponent,
		AccordionModule,
		BlockEmptyComponent,
		SharedModule,
		InputRadioComponent,
		TextInfoComponent,
		FormsModule,
		ReactiveFormsModule,
		InputCheckboxComponent,
		FlagComponent
	]
})
export class GovernmentManagementModule {}
