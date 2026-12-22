# get Availability Zones in the choosen AWS region
data "aws_availability_zones" "foodie" {
  state = "available"
}

# create foodie VPC
resource "aws_vpc" "foodie" {
  cidr_block           = var.vpc_cidr
  enable_dns_support   = true
  enable_dns_hostnames = true

  tags = {
    Name        = "${var.project_name}-vpc"
    Project     = var.project_name
    Environment = "capstone"
  }
}

# create Internet Gateway
resource "aws_internet_gateway" "foodie" {
  vpc_id = aws_vpc.foodie.id

  tags = {
    Name    = "${var.project_name}-igw"
    Project = var.project_name
  }
}

# create two public subnets
resource "aws_subnet" "public" {
  count = length(var.public_subnet_cidrs)

  vpc_id                  = aws_vpc.foodie.id
  cidr_block              = var.public_subnet_cidrs[count.index]
  availability_zone       = data.aws_availability_zones.foodie.names[count.index]
  map_public_ip_on_launch = true

  tags = {
    Name    = "${var.project_name}-public-${count.index + 1}"
    Project = var.project_name
    Type    = "Public"
  }
}

# Create two private subnets
resource "aws_subnet" "private" {
  count = length(var.private_subnet_cidrs)

  vpc_id            = aws_vpc.foodie.id
  cidr_block        = var.private_subnet_cidrs[count.index]
  availability_zone = data.aws_availability_zones.foodie.names[count.index]

  tags = {
    Name    = "${var.project_name}-private-${count.index + 1}"
    Project = var.project_name
    Type    = "Private"
  }
}

# create public route table
resource "aws_route_table" "public" {
  vpc_id = aws_vpc.foodie.id

  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.foodie.id
  }

  tags = {
    Name    = "${var.project_name}-public-rt"
    Project = var.project_name
  }
}

# associate public subnets with public route table
resource "aws_route_table_association" "public" {
  count = length(aws_subnet.public)

  subnet_id      = aws_subnet.public[count.index].id
  route_table_id = aws_route_table.public.id
}

# allocate Elastic IP for NAT Gateway
resource "aws_eip" "foodie_nat" {
  domain = "vpc"

  tags = {
    Name    = "${var.project_name}-nat-eip"
    Project = var.project_name
  }
}

# create NAT Gateway in the first public subnet
resource "aws_nat_gateway" "foodie" {
  allocation_id = aws_eip.foodie_nat.id
  subnet_id     = aws_subnet.public[0].id

  depends_on = [aws_internet_gateway.foodie]

  tags = {
    Name    = "${var.project_name}-nat"
    Project = var.project_name
  }
}

# Create private route table
resource "aws_route_table" "private" {
  vpc_id = aws_vpc.foodie.id

  route {
    cidr_block     = "0.0.0.0/0"
    nat_gateway_id = aws_nat_gateway.foodie.id
  }

  tags = {
    Name    = "${var.project_name}-private-rt"
    Project = var.project_name
  }
}

# Associate private subnets with private route table
resource "aws_route_table_association" "private" {
  count = length(aws_subnet.private)

  subnet_id      = aws_subnet.private[count.index].id
  route_table_id = aws_route_table.private.id
}

