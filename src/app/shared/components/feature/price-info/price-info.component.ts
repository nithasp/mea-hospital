import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormControl } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { IconComponent } from "../../../../ui/icon/icon.component";
import { ButtonComponent } from "../../../../ui/button/button.component";
import { PopoverModule } from "@ui/popover/popover.module";

@Component({
	selector: "app-price-info",
	standalone: true,
	imports: [CommonModule, TranslocoModule, PopoverModule, IconComponent, ButtonComponent],
	templateUrl: "./price-info.component.html",
	styleUrls: ["./price-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class PriceInfoComponent implements OnInit {
  @Input() isMasterPackage: boolean = false;
	@Input() itemId: number;
	@Input() visitUuid: string = '';
	@Input() patientUuid: string = '';
	@Input() catalogType: string;
	@Input() control = new FormControl();
	@Input() itemPriceControl = new FormControl<number | null>(null);
	@Input() quantity: number = 1;
	@Input() selfPay: boolean;
  @Input() unitPrice: number = 0;
	@Input({ required: true }) visitOrderType: "OPD" | "IPD";
	@Input() reimbursementPrice: number;
  @Input() isCustomPrice: boolean = false;
  @Output() selfPayPriceUpdated: EventEmitter<number> = new EventEmitter<number>();
	public reimbursePrice: number;
	public nonReimbursePrice: number;
	public totalAmount :number

	constructor(private patientOrderWrapperService: PatientOrderWrapperService) {}

	ngOnInit(): void {
    if(!this.isMasterPackage){
		  this.calculateTotalPrice();
    }else{
      this.calculateTotalPackageItemPrice();
    }
	}

	ngOnChanges(changes: SimpleChanges) {
    if(!this.isMasterPackage){
        if (changes["itemId"] || (changes["visitUuid"] && !changes["visitUuid"].firstChange)) {
          this.getPrice();
      }
    }
    
		if (changes["quantity"] && !changes["quantity"].firstChange) {
      if(this.isMasterPackage){
        this.calculateTotalPackageItemPrice();
      }else{
			  this.calculateTotalPrice();
      }
		}
	}

  public calculateTotalPackageItemPrice() {
    this.control.setValue(this.unitPrice * this.quantity ?? 0);
    this.totalAmount = this.quantity * this.unitPrice
    this.selfPayPriceUpdated.emit(this.totalAmount);
  }

	public calculateTotalPrice() {
		if (this.selfPay) {
			this.control.setValue(this.itemPriceControl.value! * this.quantity ?? 0);
			this.reimbursePrice = 0;
			this.nonReimbursePrice = this.itemPriceControl.value! * this.quantity ?? 0;
			this.totalAmount= this.nonReimbursePrice;
		} else {
			this.control.setValue(this.itemPriceControl.value! * this.quantity ?? 0);
			this.reimbursePrice = this.reimbursementPrice * this.quantity ?? 0;
			this.nonReimbursePrice = (this.itemPriceControl.value! * this.quantity ?? 0) - this.reimbursePrice;
			this.totalAmount= this.reimbursePrice + this.nonReimbursePrice;
		}

		if (this.nonReimbursePrice < 0) {
			this.nonReimbursePrice = 0;
			this.reimbursePrice = this.control.value;
			this.totalAmount= this.reimbursePrice;
		}

    this.selfPayPriceUpdated.emit(this.totalAmount);
	}

	public setNullValue() {
		this.control.setValue(null);
		this.reimbursePrice = 0;
		this.nonReimbursePrice = 0;
	}

	public getPrice() {
		const payload: IPricePayload = {
			item_id: this.itemId,
			visit_uuid: this.visitUuid,
			patient_uuid: this.patientUuid,
			type: this.catalogType
		};
		if (this.itemId) {
			this.patientOrderWrapperService
				.getPriceForItem(payload)
				.pipe()
				.subscribe({
					next: res => {
						const price = this.visitOrderType == "OPD" ? res.item_opd_price : res.item_ipd_price;
						const reimbursePrice =
							this.visitOrderType == "OPD" ? res.opd_reimbursement_price : res.ipd_reimbursement_price;
						this.itemPriceControl.setValue(price);
						if (!res.self_pay) {
              this.selfPay = res.self_pay;
							this.reimbursementPrice = reimbursePrice ?? 0;
						}
						this.calculateTotalPrice();
					},
					error: err => {
						this.setNullValue();
						console.log(err);
					}
				});
		} else {
			this.setNullValue();
		}
	}
}

export interface IPricePayload {
	item_id: number;
	visit_uuid: string;
	patient_uuid: string;
	type: string;
}
