import { CommonModule } from "@angular/common";
import {
	AfterViewInit,
	ChangeDetectionStrategy,
	Component,
	Inject,
	OnInit,
	signal,
	WritableSignal
} from "@angular/core";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { HeaderComponent } from "@layout/header/header.component";
import { BaseComponent } from "@shared/components/base/base.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { LanguageValueEnum, TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { BillingInvoiceManagementHttpService } from "@shared/services/local-services/http/billing-invoice-management-http.service";
import { BillingInvoiceManagementWrapperService } from "@shared/services/local-services/wrapper/billing-invoice-management-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { ICustomReceiptFormDialogInput } from "./custom-receipt-form-dialog-input";
import {
	LanguagePrintModelComponent,
	LanguagePrintModelComponentInput
} from "@shared/components/feature/language-print-model/language-print-model.component";
import { MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { finalize, tap } from "rxjs";
import { FormGroup } from "@angular/forms";
import {
	BillingInvoiceManagementCustomReceiptForm,
	IBillingInvoiceManagementCustomReceiptForm
} from "@shared/models/forms/billing-invoice-management-custom-receipt.form";
import { MatMenuModule } from "@angular/material/menu";

@Component({
	selector: "app-custom-receipt-form-dialog",
	templateUrl: "./custom-receipt-form-dialog.component.html",
	styleUrls: ["./custom-receipt-form-dialog.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		DialogComponent,
		ButtonComponent,
		UpdateAtInfoV2Component,
		InputTextComponent,
		InputTextareaComponent,
		IconComponent,
		LoaderContentComponent,
		MatMenuModule,
	],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "billing" },
		BillingInvoiceManagementWrapperService,
		BillingInvoiceManagementHttpService,
		HeaderComponent
	],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomReceiptFormDialogComponent extends BaseComponent implements OnInit, AfterViewInit {
	protected selectedLanguage: WritableSignal<string> = signal(
		this._translocoService.getActiveLang() === TranslationLanguageEnum.ENGLISH ? "English (UK)" : "Thai"
	);
	protected billingInvoiceManagementCustomReceiptForm: FormGroup<IBillingInvoiceManagementCustomReceiptForm> =
		new FormGroup(new BillingInvoiceManagementCustomReceiptForm());
	protected isLoading: WritableSignal<boolean> = signal(true);
	protected isUpdatingLanguage: WritableSignal<boolean> = signal(false);
	protected isViewMode: WritableSignal<boolean> = signal(false);

	protected readonly TranslationLanguageEnum = TranslationLanguageEnum;

	constructor(
		@Inject(MAT_DIALOG_DATA) protected data: ICustomReceiptFormDialogInput,
		private _matDialogRef: MatDialogRef<CustomReceiptFormDialogComponent, boolean | undefined>,
		private _translocoService: TranslocoService,
		private _headerComponent: HeaderComponent,
		private _utilityService: UtilityService,
		private _matDialog: MatDialog,
		private _billingInvoiceManagementWrapperService: BillingInvoiceManagementWrapperService
	) {
		super();

		this.isViewMode.set(data.isViewMode);

    this._translocoService.langChanges$
			.pipe(
				this.pickUntil(),
				tap(() => {
					this.isUpdatingLanguage.set(false);
				})
			)
			.subscribe();
	}

	ngOnInit() {}

	ngAfterViewInit(): void {
		setTimeout(() => {
			if (this.data.id) {
				this._getInitialData();
			} else {
				this.isLoading.set(false);
			}
		}, TABLE_LOAD_DELAY);
	}

	protected languageSelectionChanged(event: MouseEvent, lang: TranslationLanguageEnum) {
		this._headerComponent.onLangChange(event, lang);
		this.selectedLanguage.set(lang === TranslationLanguageEnum.ENGLISH ? "English (UK)" : "ภาษาไทย");
    this.isUpdatingLanguage.set(true);
	}

	protected onEdit(): void {
		this.isViewMode.set(!this.isViewMode());
	}

  protected onClose(value?: boolean): void {
		this._matDialogRef.close(value);
	}

	protected onPrint(): void {
		const dialog = this._matDialog.open<LanguagePrintModelComponent, LanguagePrintModelComponentInput, void>(
			LanguagePrintModelComponent,
			{
				autoFocus: false,
				width: MODAL_WIDTH_SM,
				data: {
					title: this._translocoService.translate("receipt_print", {}, "billing"),
					fetchApi: (filters: { id: number; language: number; languageName: LanguageValueEnum }) => {
						return this._billingInvoiceManagementWrapperService.printReceipt(
							13,
							filters.languageName === LanguageValueEnum.THAI,
							"Copy"
						);
					},
					defaultLanguage: LanguageValueEnum.THAI,
					filters: {
						id: 0
					}
				}
			}
		);

		dialog
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(() => {});
	}

	private _getInitialData(): void {
		this.isLoading.set(true);

		this._billingInvoiceManagementWrapperService
			.getCustomReceipt(Number(702))
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading.set(false);
				})
			)
			.subscribe({
				next: res => {
					this.billingInvoiceManagementCustomReceiptForm = new FormGroup(
						BillingInvoiceManagementCustomReceiptForm.mapFromViewModel(res)
					);
				},
				error: err => {
					return this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}
}
