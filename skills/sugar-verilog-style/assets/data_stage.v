// **********************************************************
// * Filename    : data_stage.v
// * Description : Register valid and payload for one cycle
// **********************************************************

`timescale 1ns/1ps
`default_nettype none

module data_stage #(
    parameter               WIDTH                   = 8
) (
    //==========================================================================
    // Clock and Reset
    //==========================================================================
    input  wire                   clk                       ,
    input  wire                   rst_n                     ,

    //==========================================================================
    // Input Channel
    //==========================================================================
    input  wire                   in_valid                  ,
    input  wire [WIDTH-1:0]       in_data                   ,

    //==========================================================================
    // Output Channel
    //==========================================================================
    output reg                    out_valid                 ,
    output reg  [WIDTH-1:0]       out_data
);

    //==========================================================================
    // Hold the previous payload during idle cycles
    //==========================================================================
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            out_valid <= 1'b0;
            out_data  <= {WIDTH{1'b0}};
        end else begin
            out_valid <= in_valid;
            if (in_valid) begin
                out_data <= in_data;
            end
        end
    end

endmodule

`default_nettype wire
