# Hardware Components and Pins

Build the catalog with `node bin/catalog.mjs catalog`. Open catalog/index.html to search, filter by category, copy module JSON, or download transparent SVG files for the active theme. catalog/svg contains standalone light-theme files. Place modules in the IR `modules` array and keep IDs globally unique. `symbol` controls the outline, `type` sets the semantic category, and `edits.tint` changes only the color. Omitting `symbol` preserves the generic rectangle. Do not infer components automatically from label substrings.

## Model

When ports are omitted for a fixed symbol, the compiler generates the ports in the table below; names are case-sensitive. Left/right pins run top to bottom. Top pins are control inputs. Connect node IDs to port names, for example `u_mux.Y` to `u_reg.D`. To show bit widths, protocols, or custom names, provide the full `ports` array in the table's order, direction, and side. Do not use `count` or `alignPorts` to alter fixed pins. An unconnected stub represents an omitted connection; do not infer a floating node or fixed logic level from it.

```json
{
  "version": 3, "title": "Mux and register (partial)", "columns": 2,
  "modules": [
    {"id":"u_mux","type":"compute","symbol":"mux","label":"MUX"},
    {"id":"u_reg","type":"memory","symbol":"reg","label":"REG"}
  ],
  "connections": [{"from":"u_mux.Y","to":"u_reg.D","kind":"data"}]
}
```

| Category | symbol | type | Ordered ports (L=left in, R=right out, T=top in) |
|---|---|---|---|
| Arithmetic and selection | `alu` | compute | L A · L B · R Y · T OP |
| Arithmetic and selection | `mux` | compute | L A · L B · R Y · T S |
| Arithmetic and selection | `demux` | compute | L A · R Y0 · R Y1 · T S |
| Arithmetic and selection | `mul` | compute | L A · L B · R Y |
| Arithmetic and selection | `add` | compute | L A · L B · R Y |
| Arithmetic and selection | `sub` | compute | L A · L B · R Y |
| Arithmetic and selection | `mac` | compute | L A · L B · R Y · T C |
| Arithmetic and selection | `cmp` | compute | L A · L B · R Y |
| Sequential and registers | `reg` | memory | L D · L CLK · R Q |
| Sequential and registers | `dff` | memory | L D · L CLK · R Q |
| Sequential and registers | `dffn` | memory | L D · L CLK · R Q |
| Sequential and registers | `dffr` | memory | L D · L CLK · R Q · T RN |
| Sequential and registers | `latch` | memory | L D · L EN · R Q |
| Sequential and registers | `tff` | memory | L T · L CLK · R Q |
| Sequential and registers | `jkff` | memory | L J · L CLK · L K · R Q |
| Basic logic | `and` | compute | L A · L B · R Y |
| Basic logic | `nand` | compute | L A · L B · R Y |
| Basic logic | `or` | compute | L A · L B · R Y |
| Basic logic | `nor` | compute | L A · L B · R Y |
| Basic logic | `xor` | compute | L A · L B · R Y |
| Basic logic | `xnor` | compute | L A · L B · R Y |
| Basic logic | `inv` | compute | L A · R Y |
| Basic logic | `buf` | compute | L A · R Y |
| Basic logic | `tbuf` | compute | L A · R Y · T EN |
| Clock | `clk` | control | R CLK |
| Clock | `osc` | control | R CLK |
| Clock | `pll` | control | L REF · R CLK |
| Clock | `clkdiv` | control | L CLK · R Q |
| Clock | `clkbuf` | control | L CLK · R Q |
| Clock | `clkinv` | control | L CLK · R Q |
| Clock | `clkmux` | control | L A · L B · R Y · T S |
| Clock | `icg` | control | L CLK · L EN · R Q |
| Clock | `sicg` | control | L CLK · L EN · L TE · R Q |
| Analog | `amp` | interface | L A · R Y |
| Analog | `opamp` | interface | L N · L P · R Y |
| Analog | `comparator` | interface | L P · L N · R Y |
| Storage | `mem` | memory | Declared by design |
| Storage | `rom` | memory | Declared by design |
| Storage | `ram` | memory | Declared by design |
| Storage | `sram` | memory | Declared by design |
| Storage | `dram` | memory | Declared by design |
| Storage | `rf` | memory | Declared by design |
| Storage | `fifo` | memory | Declared by design |
| Storage | `buffer` | memory | Declared by design |
| Storage | `stack` | memory | Declared by design |
| Sequential and registers | `shift_register` | memory | L D · R Q · T CLK |
| Arithmetic and selection | `barrel_shifter` | compute | L A · R Y · T SHAMT |
| Storage | `line_buffer` | memory | Declared by design |
| Storage | `window_buffer` | memory | Declared by design |
| Storage | `ping_pong_buffer` | memory | Declared by design |
| Storage | `circular_buffer` | memory | Declared by design |
| Storage | `multi_bank_sram` | memory | Declared by design |
| Storage | `cache` | memory | Declared by design |
| Compute hierarchy | `sm` | compute | Declared by design |
| Compute hierarchy | `pe` | compute | Declared by design |
| AMBA interconnect | `amba` | bus | Declared by design |
| AMBA interconnect | `axi` | bus | Declared by design |
| AMBA interconnect | `ahb` | bus | Declared by design |
| AMBA interconnect | `apb` | bus | Declared by design |
| Compound gate · AOI21 | `aoi21` | compute | L A · L B · L C · R Y |
| Compound gate · OAI21 | `oai21` | compute | L A · L B · L C · R Y |
| Compound gate · AOI22 | `aoi22` | compute | L A · L B · L C · L D · R Y |
| Compound gate · OAI22 | `oai22` | compute | L A · L B · L C · L D · R Y |
| Sequential and registers · Scan DFF | `sdff` | memory | L D · L SI · L CLK · T SE · R Q |
| Sequential and registers · Two-stage synchronizer | `sync2` | memory | L D · L CLK · R Q |
| Clock domain crossing · CDC | `cdc` | control | Declared by design |
| Clock domain crossing · Pulse synchronizer | `cdc_pulse` | control | Declared by design |
| Clock domain crossing · Handshake synchronizer | `cdc_handshake` | control | Declared by design |
| Clock domain crossing · Asynchronous FIFO | `async_fifo` | memory | Declared by design |
| Analog · ADC | `adc` | interface | L IN · T CLK · R Y |
| Analog · DAC | `dac` | interface | L IN · T CLK · R Y |
| Analog · LDO regulator | `ldo` | interface | L VIN · T EN · R VOUT |
| High-speed interface · SerDes | `serdes` | interface | Declared by design |
| High-speed interface · PHY | `phy` | interface | Declared by design |
| Compute hierarchy · NoC router | `noc_router` | compute | Declared by design |
| Compute hierarchy · Tensor core | `tensor_core` | compute | Declared by design |

`sm` and `pe` may also use `group` to contain real submodules. Macro components provide only visual categories; ports and protocols must come from design material. AMBA, AXI, AHB, and APB use thick bidirectional arrows for aggregate interconnect. Text distinguishes protocols. Direct interface branches use narrower bidirectional arrows and imply no bandwidth, channel count, or physical crossbar. Declare independent AXI channels separately per the design. The ROM lock denotes read-only semantics; SRAM hatching and SM stripes do not represent actual bank or lane counts.

DFFN is falling-edge triggered. DFFR's RN is an active-low reset without a specified sync or async mode. SICG's TE is scan enable. OPAMP places negative above positive; the analog COMPARATOR places positive above negative. CMP is a digital-comparison placeholder; put the comparison in `label` or `detail`. Clock-path examples use dashed `control` edges to emphasize control signals. Drawings provide no electrical simulation, timing constraints, or process-library mapping.

AOI21 outputs ¬((A ∧ B) ∨ C); OAI21 outputs ¬((A ∨ B) ∧ C). The 22 variants use C and D for the second input group. SDFF's SE selects scan input SI. SYNC2 denotes a two-register synchronizer. CDC, asynchronous FIFO, SerDes, PHY, NoC router, and tensor core are architectural macros whose interfaces come from the design. ADC, DAC, and LDO indicate simplified functions and omit auxiliary pins such as power and reference. The library does not verify CDC safety.

## Sources and Abstraction Level

The sources below establish drawing conventions. This library draws its paths and icons independently. Standard logic gates use distinctive American outlines. AMBA, SM, and storage macros use library-specific visual conventions and claim no single standard icon.

- NVIDIA H100 overview, page 6. Layered repeated SMs, shared cache, and external memory. <https://developer-blogs.nvidia.com/wp-content/uploads/2024/08/How-To-Write-A-CUDA-Program.pdf#page=6>
- Arm Introduction to AMBA AXI, figure 3-3. Distinguish protocol interconnect from bridge modules. <https://documentation-service.arm.com/static/6560cd802c8b3557fee70a89#page=13>
- Chen et al., IEEE JSSC 2017, Eyeriss, figures 10 and 12. Separate interconnect from internal PE FIFOs and arithmetic datapaths. <https://eems.mit.edu/wp-content/uploads/2016/11/eyeriss_jssc_2017.pdf#page=8>
- Chen et al., IEEE JETCAS 2019, Eyeriss v2, figures 5 and 6. Represent compute clusters, memory clusters, and interconnect hierarchically. <https://eems.mit.edu/wp-content/uploads/2019/04/2019_jetcas_eyerissv2.pdf#page=4>
- University of Pittsburgh, Datapath Elements. ALU, MUX, and register interfaces. <https://people.cs.pitt.edu/~cho/cs0447/currentsemester/handouts/lect-datapath_4up.pdf#page=2>
- TI, combinational-logic and clock-edge symbols. <https://www.ti.com/lit/ds/symlink/sn74lvc1g57.pdf> and <https://www.ti.com/lit/ds/symlink/sn74ahct74q-q1.pdf#page=2>
- Analog Devices, op-amp polarity. <https://wiki.analog.com/_media/resources/eval/user-guides/two_opamp_test_loop.pdf#page=4>
- SkyWater SKY130, scan-gated clock-cell interface. <https://skywater-pdk.readthedocs.io/en/main/contents/libraries/sky130_fd_sc_hs/cells/sdlclkp/README.html>


## Storage and Shifting

[Free layout](../examples/cells/storage.json) and [panel layout](../examples/cells/storage-paper.json) contain the same ten symbols. Slots, arrows, and stages inside a symbol are structural cues only; they do not declare actual depth, occupancy, valid cycles, or netlist connectivity. Put actual parameters in `detail` for automatic layout or the first line of `lines` for a panel layout; ports and connections follow the design. To show every logic stage accurately, expand stages into separate instances.

| Design intent | Drawing and selection criteria |
| --- | --- |
| FIFO | `fifo` shows first-in, first-out order with co-directional arrows at both ends and a horizontal slot row. Add read/write pointers and full/empty signals per the design. Keep `async_fifo` for clock-domain-crossing FIFOs. |
| Buffer | `buffer` shows temporary storage with a double-line storage window and outer stubs for data paths; it implies no access order. Add pointers for a circular buffer or expand a ping-pong buffer into two banks plus switch control. Use `buf` for a logic buffer gate. |
| Stack | `stack` distinguishes LIFO with same-side push/pop and a top-of-stack indicator. The icon does not define address growth or SP update behavior. |
| Shift register | `shift_register` shows serial shifting with a shared clock and inter-stage arrows. Use a detail view for taps, parallel load, or enable. |
| Barrel shifter | `barrel_shifter` shows a combinational network with selectable 1-, 2-, and 4-bit shift stages. The top bus is shift amount SHAMT; each stage uses the corresponding control bit. Numbers denote selectable shift weights, not clock cycles. |
| Line buffer | `line_buffer` shows consecutive scan lines with parallel bars and a return path. |
| Window buffer | `window_buffer` shows a neighborhood with a 2D grid, highlighted subregion, and sliding direction. |
| Ping-pong buffer | `ping_pong_buffer` shows read/write role exchange with two storage blocks and alternating arrows. |
| Circular buffer | `circular_buffer` shows address wraparound with a segmented closed loop. |
| Multi-bank SRAM | `multi_bank_sram` shows multiple banks as separate array columns with a shared interface. |

Treat “barrel register” as a barrel shifter and use `barrel_shifter` consistently. Add a separate `reg` when an output register is confirmed. If an old draft used `barrel_register`, verify CLK and D/Q connections and change the combinational device to A/Y and SHAMT.

### Icon References

Symbols are original library schematics. Vendor material establishes ports, storage policy, and compute boundaries; papers provide structural-expression references. Synopsys references are limited to the public IP catalog.

- [AMD PG057 FIFO Generator, figures 1-8](https://docs.amd.com/api/khub/documents/Ds0JjAYlvIFpRMxJMOrbRw/content) and [DW_fifo_s1_sf](https://www.synopsys.com/dw/ipdir.php?c=DW_fifo_s1_sf) distinguish interface wrappers from basic queues.
- [Vivado HLS UG902](https://docs.amd.com/api/khub/documents/JAV3BHv2zlKiFEvPkEX6qA/content#page=84) discusses ping-pong storage. [NSDI 2014, figure 1](https://files.usenix.org/s3fs-public/cdn/nsdi14-paper-dragojevic.pdf#page=4) shows circular buffers. A generic Buffer does not default to either implementation.
- [Arm Cortex-M stack operations, figure 1](https://developer.arm.com/community/arm-community-blogs/b/architectures-and-processors-blog/posts/how-much-stack-memory-do-i-need-for-my-arm-cortex--m-applications) and [DW_stack](https://www.synopsys.com/dw/ipdir.php?c=DW_stack) distinguish top-of-stack semantics from implementation.
- [AMD UG474 Shift Register Data Flow](https://docs.amd.com/r/en-US/ug474_7Series_CLB/Shift-Register-Data-Flow) explains shifting and readout.
- [Arm ARM7TDMI TRM, figure 1-2](https://documentation-service.arm.com/static/5e8e1323fd977155116a3129?token=#page=29), [DW01_bsh](https://www.synopsys.com/dw/ipdir.php?c=DW01_bsh), and [IEEE TCAS-II, Das and Khatri, figure 1](https://people.engr.tamu.edu/sunilkhatri/projects-web/papers/sabya-td-barrel-tcas.pdf#page=2) respectively cover datapath position, component category, and multistage selection structure.
