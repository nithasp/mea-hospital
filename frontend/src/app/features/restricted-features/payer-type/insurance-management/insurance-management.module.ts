import { SlideToggleDemoComponent } from "src/app/features/design-system/slide-toggle-demo/slide-toggle-demo.component";

import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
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
import { IncomeTypeHttpService } from "@shared/services/local-services/http/income-type-http.service";
import { InsuranceManagementHttpServices } from "@shared/services/local-services/http/insurance-management-http.services";
import { PayerTypeHttpService } from "@shared/services/local-services/http/payer-type-http.service";
import { IncomeTypeWrapperService } from "@shared/services/local-services/wrapper/income-type-wrapper.service";
import { InsuranceManagementWrapperServices } from "@shared/services/local-services/wrapper/insurance-management-wrapper.services";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";

import { InputCheckboxComponent } from "../../../../ui/controls/input-checkbox/input-checkbox.component";
import { InputRadioComponent } from "../../../../ui/controls/input-radio/input-radio.component";
import { FlagComponent } from "../../../../ui/flag/flag.component";
import { TextInfoComponent } from "../../../../ui/text/text-info/text-info.component";
import { SharedModule } from "../../patient-relations/core/shared/shared.module";

import { BasicInfoFormComponent } from "./insurance-management-create/basic-info-form/basic-info-form.component";
import { InsuranceManagementCreateComponent } from "./insurance-management-create/insurance-management-create.component";
import { InsuranceManagementHistoryLogsComponent } from "./insurance-management-history-logs/insurance-management-history-logs.component";
import { InsuranceManagementLayoutComponent } from "./insurance-management-layout/insurance-management-layout.component";
import { InsuranceManagementListComponent } from "./insurance-management-list/insurance-management-list.component";
import { CorpPlanBasicInfoFormComponent } from "./insurance-management-plan-create/corp-plan-basic-info-form/corp-plan-basic-info-form.component";
import { CorpPlanDiscountFactorFormComponent } from "./insurance-management-plan-create/corp-plan-discount-factor-form/corp-plan-discount-factor-form.component";
import { InsuranceManagementPlanCreateComponent } from "./insurance-management-plan-create/insurance-management-plan-create.component";
import { InsuranceManagementPlanDuplicatePlanComponent } from "./insurance-management-plan-duplicate-plan/insurance-management-plan-duplicate-plan.component";
import { InsuranceManagementPlanListComponent } from "./insurance-management-plan-list/insurance-management-plan-list.component";
import { InsuranceManagementPlanViewComponent } from "./insurance-management-plan-view/insurance-management-plan-view.component";
import { InsuranceBasicViewComponent } from "./insurance-management-view/insurance-basic-view/insurance-basic-view.component";
import { InsuranceBusinessOfficeViewComponent } from "./insurance-management-view/insurance-business-office-view/insurance-business-office-view.component";
import { InsuranceHeadQuartersViewComponent } from "./insurance-management-view/insurance-head-quarters-view/insurance-head-quarters-view.component";
import { InsuranceInvoiceAddressViewComponent } from "./insurance-management-view/insurance-invoice-address-view/insurance-invoice-address-view.component";
import { InsuranceManagementViewComponent } from "./insurance-management-view/insurance-management-view.component";
import { InsuranceManagementRoutingModule } from "./insurance-management-routing.module";

@NgModule({
	providers: [
		PayerTypeHttpService,
		PayerTypeWrapperService,
		IncomeTypeWrapperService,
		IncomeTypeHttpService,
		InsuranceManagementHttpServices,
		InsuranceManagementWrapperServices
	],
	declarations: [
		InsuranceManagementLayoutComponent,
		InsuranceManagementListComponent,
		InsuranceManagementCreateComponent,
		BasicInfoFormComponent,
		InsuranceManagementViewComponent,
		InsuranceBasicViewComponent,
		InsuranceHeadQuartersViewComponent,
		InsuranceBusinessOfficeViewComponent,
		InsuranceInvoiceAddressViewComponent,
		InsuranceManagementPlanListComponent,
		InsuranceManagementPlanViewComponent,
		InsuranceManagementPlanDuplicatePlanComponent,
		InsuranceManagementPlanCreateComponent,
		CorpPlanBasicInfoFormComponent,
		CorpPlanDiscountFactorFormComponent,
		InsuranceManagementHistoryLogsComponent
	],
	imports: [
		CommonModule,
		InsuranceManagementRoutingModule,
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
		InputRadioComponent,
		TextInfoComponent,
		SharedModule,
		InputCheckboxComponent,
		FlagComponent
	]
})
export class InsuranceManagementModule {}
