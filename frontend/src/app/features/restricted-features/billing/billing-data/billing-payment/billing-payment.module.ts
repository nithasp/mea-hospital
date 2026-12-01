import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { BillingPaymentComponent } from "./billing-payment.component";
import { TranslocoModule } from "@jsverse/transloco";
import { BillingPaymentRoutingModule } from "./billing-payment-routing.module";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { BillingPaymentHelper } from "./billing-payment.helper";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { FormatDateTimePipe } from "@shared/pipes/format-date-time.pipe";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { MatTableModule } from "@angular/material/table";
import { OutstandingDialogComponent } from "./outstanding-dialog/outstanding-dialog.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";

@NgModule({
	imports: [
		CommonModule,
		BillingPaymentRoutingModule,
		TranslocoModule,
		BlockInfoComponent,
		ChipSetComponent,
		TextBadgeComponent,
		ButtonComponent,
		IconComponent,
		GenericTableModule,
		InputTextareaComponent,
		LoaderContentComponent,
		FormatDateTimePipe,
		PricePipe,
		DialogComponent,
		PopoverModule,
		MatTableModule,
    ErrorHandlerComponent
	],
	declarations: [BillingPaymentComponent, OutstandingDialogComponent],
	providers: [BillingPaymentHelper, PricePipe]
})
export class BillingPaymentModule {}
