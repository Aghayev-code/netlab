%% why-subnet | Why Subnet at All | Broadcast size, security and order.
- Broadcast domains and performance :: Estimate broadcast load for a given number of hosts
- Security boundaries :: Relate subnets to firewall zones
- Costs of too many subnets :: Weigh administration against isolation
! Propose a subnet structure for a hospital floor and defend each boundary.
%% binary-method | The Binary Method | Slow, certain and the basis of everything else.
- Borrowing bits :: Show how borrowed bits create subnets
- Finding network and broadcast in binary :: Derive all four values for any prefix
- Powers of two without hesitation :: Recall host and subnet counts from /8 to /30
! Solve ten problems on paper with the bit view hidden.
%% block-size | The Block-Size Method | Subnetting in your head.
- The interesting octet :: Find the block size in one step
- Networks in the fourth octet :: Solve /25 to /30 problems in under 15 seconds
- Networks in the second and third octet :: Extend the method to /9 to /23
! Timed drill: twenty random addresses with a target of five minutes.
%% subnet-requirements | From Requirements to Prefix | How many hosts, how many networks?
- Designing for hosts :: Choose the smallest prefix that fits with reserve
- Designing for networks :: Choose a prefix that yields enough subnets
- When both constraints collide :: Recognise that a block is too small and say why
! Fit a given organisation into one /22, or prove that it cannot be done.
%% flsm | Equal-Sized Subnets | Fixed-length subnetting.
- Dividing a block evenly :: List all subnets of a block with ranges
- Subnet zero and the last subnet :: Explain the historical restriction and today’s practice
- Waste in fixed-length plans :: Quantify unused addresses
! Divide a /24 for eight classrooms and document it.
%% vlsm | Variable-Length Subnet Masks | The right size for each network.
- Largest first :: Allocate without fragmentation
- Point-to-point links inside the plan :: Reserve a block for transit networks
- Checking for overlaps :: Verify a finished plan systematically
! Build a VLSM plan for headquarters, three branches and all links from a single /23.
%% summarisation | Route Summarisation | Many networks, one line.
- Finding a summary by binary comparison :: Calculate the smallest covering prefix
- Exact and overreaching summaries :: Identify which foreign networks a summary would attract
- Designing for summarisation :: Assign addresses so that each site is one prefix
! Reduce a routing table from forty entries to four without black holes.
%% wildcard-masks | Wildcard Masks | The inverse view used by ACLs and OSPF.
- Calculating wildcards :: Convert between mask and wildcard
- Matching ranges and single hosts :: Write matches for hosts, subnets and blocks
- Non-contiguous wildcards :: Interpret a mask that matches odd addresses only
! Correct five access rules that match more than intended.
%% subnet-troubleshooting | Troubleshooting Subnet Errors | When masks disagree.
- Asymmetric masks :: Predict which direction fails
- Overlapping subnets on a router :: Explain why a configuration is refused or misroutes
- Migrating a live subnet to a new size :: Plan the change without isolating hosts
! Find the three devices with the wrong prefix in a network of twelve.
%% subnetting-mastery | Speed and Exam Practice | Fluency under time pressure.
- Mental shortcuts :: Use reference points to skip calculation
- Typical exam wordings :: Translate a text into a calculation
- Checking your result :: Validate an answer in one look
! Final drill: mixed problems with generated values and a strict time limit.
