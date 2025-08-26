import { ComponentFixture, TestBed } from "@angular/core/testing";

import { PopupNormalDiglogComponent } from "./popup-normal-diglog.component";

describe("PopupNormalDiglogComponent", () => {
	let component: PopupNormalDiglogComponent;
	let fixture: ComponentFixture<PopupNormalDiglogComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [PopupNormalDiglogComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(PopupNormalDiglogComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
