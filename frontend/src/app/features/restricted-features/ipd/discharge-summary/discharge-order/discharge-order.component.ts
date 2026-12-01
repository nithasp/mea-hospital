import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import {
	IIpdDischargeSummaryForm,
	IMasterDataEnumTypeV2,
	MasterDataEnumTypeFormV2
} from "@shared/models/forms/ipd-discharge-summary.form";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { finalize } from "rxjs";
import { IDischargeOrderOutput } from "./discharge-order-output";
import { ActivatedRoute } from "@angular/router";

@Component({
	selector: "app-discharge-order",
	templateUrl: "./discharge-order.component.html",
	styleUrls: ["./discharge-order.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class DischargeOrderComponent extends BaseComponent implements OnInit, IDischargeOrderOutput {
	@Input({ required: true }) form: FormGroup<IIpdDischargeSummaryForm>;

	protected isLoading: boolean = true;
  isViewOnly: boolean=false;

	constructor(private _cdr: ChangeDetectorRef, private _sharedWrapperService: SharedWrapperService,		private _activatedRoute: ActivatedRoute) {
		super();
	}

	public refreshOrderEnum(): void {
		this._getAllCheckBoxesTypeEnum();
	}

	ngOnInit() {
    this.isViewOnly = this._activatedRoute.snapshot.data["isViewOnly"] ?? false;
  }

	private _getAllCheckBoxesTypeEnum(): void {
		this._sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.DISCHARGE_ORDER })
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe(res => {
				this._mapDischargeOrderEnumToForm(res);
			});
	}

	private _mapDischargeOrderEnumToForm(datas: Array<AutoCompleteOption<any>>): void {
		const mappedSelectedDischargeOrder: Map<number, void> = new Map();

		for (const dischargeInitOrder of this.form.getRawValue().dischargeInitOrders ?? []) {
			mappedSelectedDischargeOrder.set(dischargeInitOrder);
		}

		for (const enumData of datas) {
			const dischargeForm: FormGroup<IMasterDataEnumTypeV2> = new FormGroup(
				MasterDataEnumTypeFormV2.mapFromViewModel(enumData, mappedSelectedDischargeOrder.has(enumData.id))
			);

			this.form.controls.dischargeOrders.push(dischargeForm);
		}
	}
}
