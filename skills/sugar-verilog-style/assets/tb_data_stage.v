// **********************************************************
// * Filename    : tb_data_stage.v
// * Description : Check reset, consecutive transfers and idle hold
// **********************************************************

`timescale 1ns/1ps
`default_nettype none

module tb_data_stage;

    //==========================================================================
    // Clock, Reset and Data
    //==========================================================================
    localparam              WIDTH = 8;

    reg                     clk                         ;
    reg                     rst_n                       ;
    reg                     in_valid                    ;
    reg         [WIDTH-1:0] in_data                     ;
    wire                    out_valid                   ;
    wire        [WIDTH-1:0] out_data                    ;

    initial clk = 1'b0;
    always #5 clk = ~clk;

    //==========================================================================
    // Device Under Test
    //==========================================================================
    data_stage #(
        .WIDTH                      (WIDTH                           )
    ) u_stage (
        .clk                        (clk                             ),
        .rst_n                      (rst_n                           ),

        .in_valid                   (in_valid                        ),
        .in_data                    (in_data                         ),

        .out_valid                  (out_valid                       ),
        .out_data                   (out_data                        )
    );

    //==========================================================================
    // Drive at the falling edge and sample after the next registered update
    //==========================================================================
    task check_cycle;
        input                   reset_n;
        input                   valid;
        input       [WIDTH-1:0] payload;
        input                   expected_valid;
        input       [WIDTH-1:0] expected_data;
        begin
            @(negedge clk);
            rst_n    = reset_n;
            in_valid = valid;
            in_data  = payload;
            @(posedge clk);
            #1;
            if ({out_valid, out_data} !== {expected_valid, expected_data}) begin
                $display("FAIL t=%0t got=%b/%h expected=%b/%h",
                         $time, out_valid, out_data, expected_valid, expected_data);
                $finish;
            end
        end
    endtask

    //==========================================================================
    // Directed Cases and Timeout
    //==========================================================================
    initial begin
        rst_n    = 1'b0;
        in_valid = 1'b0;
        in_data  = 8'h00;

        check_cycle(0, 1, 8'hFF, 0, 8'h00);
        check_cycle(1, 1, 8'h35, 1, 8'h35);
        check_cycle(1, 1, 8'hCA, 1, 8'hCA);
        check_cycle(1, 0, 8'h00, 0, 8'hCA);
        check_cycle(0, 0, 8'h00, 0, 8'h00);

        $display("PASS data_stage");
        $finish;
    end

    initial begin
        #1000;
        $display("FAIL timeout");
        $finish;
    end

endmodule

`default_nettype wire
