import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { BillingRoutingModule } from "./billing-routing.module";
import { BillingComponent } from "./billing.component";
import { ButtonComponent } from "../../../ui/button/button.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { DepositDialogComponent } from "./deposit-dialog/deposit-dialog.component";
import { IconComponent } from "../../../ui/icon/icon.component";
import { CardComponent } from "../../../ui/cards/card/card.component";
import { InputTextComponent } from "../../../ui/controls/input-text/input-text.component";
import { ModalComponent } from "../../../ui/dialogs/modal/modal.component";
import { PageModule } from "../../../layout/page/page.module";
import { TranslocoModule } from "@jsverse/transloco";
import { CancelDepositComponent } from "./deposit-dialog/cancel-deposit/cancel-deposit.component";
import { InputTextareaComponent } from "../../../ui/controls/input-textarea/input-textarea.component";
import { BlockEmptyComponent } from "../../../ui/blocks/block-empty/block-empty.component";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { CorpPatientBillingCodeWrapperService } from "@shared/services/local-services/wrapper/corp-patient-billing-code-wrapper.service";
import { CorpPatientBillingCodeHttpService } from "@shared/services/local-services/http/corp-patient-billing-code-http.service";
import { PaymentTypeWrapperService } from "@shared/services/local-services/wrapper/payment-type-wrapper.service";
import { PaymentTypeHttpService } from "@shared/services/local-services/http/payment-type-http.service";
import { PayerTypeHttpService } from "@shared/services/local-services/http/payer-type-http.service";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";
import { InsuranceManagementWrapperServices } from "@shared/services/local-services/wrapper/insurance-management-wrapper.services";
import { GovernmentManagementWrapperServices } from "@shared/services/local-services/wrapper/government-management-wrapper.services";
import { InsuranceManagementHttpServices } from "@shared/services/local-services/http/insurance-management-http.services";
import { GovernmentManagementHttpServices } from "@shared/services/local-services/http/government-management-http.services";
import { NameTranslationPipe } from "../../../shared/pipes/name-translation.pipe";
import { PricePipe } from "../../../shared/pipes/format-price.pipe";
import { ChipSetComponent } from "../../../ui/chips/chip-set/chip-set.component";
import { PopoverModule } from "../../../ui/popover/popover.module";
import { BillPaymentModalComponent } from "./shared/bill-payment-modal/bill-payment-modal.component";
import { SelectComponent } from "../../../ui/controls/select/select.component";
import { InputDateComponent } from "../../../ui/controls/input-date/input-date.component";

@NgModule({
	providers: [
		OpdWrapperService,
		OpdHttpService,
		StaffWrapperService,
		StaffHttpService,
		CorpPatientBillingCodeWrapperService,
		CorpPatientBillingCodeHttpService,
		PaymentTypeWrapperService,
		PaymentTypeHttpService,
		PayerTypeWrapperService,
		PayerTypeHttpService,
		InsuranceManagementWrapperServices,
		InsuranceManagementHttpServices,
		GovernmentManagementWrapperServices,
		GovernmentManagementHttpServices
	],
	declarations: [BillingComponent, DepositDialogComponent, CancelDepositComponent, BillPaymentModalComponent],
	imports: [
		CommonModule,
		BillingRoutingModule,
		ButtonComponent,
		DialogComponent,
		GenericTableModule,
		IconComponent,
		CardComponent,
		InputTextComponent,
		ModalComponent,
		PageModule,
		TranslocoModule,
		InputTextareaComponent,
		BlockEmptyComponent,
		PricePipe,
		NameTranslationPipe,
		ChipSetComponent,
		PopoverModule,
		SelectComponent,
		InputDateComponent
	]
})
export class BillingModule {}
